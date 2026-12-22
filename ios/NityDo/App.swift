import UIKit
import WebKit
import UserNotifications
import UniformTypeIdentifiers
import CoreText

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = PlannerController()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

final class PlannerController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, UIDocumentPickerDelegate, UNUserNotificationCenterDelegate {
    private var web: WKWebView!
    private var light = false
    private var ready = false
    private var granted = false
    private var authorizedStatus: UNAuthorizationStatus = .notDetermined
    private var scheduleGeneration = 0
    private var exportPending: URL?
    private var keyboardBottom: NSLayoutConstraint!
    private let center = UNUserNotificationCenter.current()
    private let storeURL = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("NityDo", isDirectory: true).appendingPathComponent("weeks.json")
    private var storeError = false

    override var preferredStatusBarStyle: UIStatusBarStyle { light ? .darkContent : .lightContent }
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        let config = WKWebViewConfiguration()
        let controller = WKUserContentController()
        controller.add(self, name: "nitydo")
        let bridge = """
        (() => {
          const sync = (method, value = '') => prompt('NityDo:'+method, String(value));
          const send = (method, ...args) => window.webkit.messageHandlers.nitydo.postMessage({method,args});
          window.PlanCycleStore = {
            load:()=>{const v=sync('load');if(v===null)throw Error('Storage unavailable');return v;},
            save:v=>sync('save',v)==='true',
            reminderStatus:()=>sync('status')||'{}',
            chrome:v=>send('chrome',v), copy:v=>send('copy',v),
            openSocial:v=>send('openSocial',v), exportFile:(name,raw)=>send('exportFile',name,raw),
            importFile:()=>send('importFile'), requestNotify:()=>send('requestNotify'),
            testNotification:()=>send('testNotification'), requestExact:()=>send('settings'),
            requestDnd:()=>send('settings'), channelSettings:()=>send('settings'),
            setVolume:()=>send('settings'), haptic:v=>send('haptic',v)
          };
        })();
        """
        controller.addUserScript(WKUserScript(source: bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController = controller
        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.backgroundColor = .black
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        keyboardBottom = web.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor)
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor), web.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor), web.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor), keyboardBottom])
        if #available(iOS 15.0, *) {
            keyboardBottom.isActive = false
            web.bottomAnchor.constraint(equalTo: view.keyboardLayoutGuide.topAnchor).isActive = true
        }
        center.delegate = self
        NotificationCenter.default.addObserver(self, selector: #selector(becameActive), name: UIApplication.didBecomeActiveNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(becameActive), name: UIApplication.significantTimeChangeNotification, object: nil)
        if let page = Bundle.main.url(forResource: "index", withExtension: "html") {
            web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
        }
        updatePermission()
    }
    private func local(_ frame: WKFrameInfo) -> Bool { frame.isMainFrame && frame.request.url?.isFileURL == true }
    private func js(_ script: String) { guard ready else { return }; web.evaluateJavaScript(script) { _,_ in } }
    private func json(_ data: Any) -> String {
        guard let d = try? JSONSerialization.data(withJSONObject: data, options: [.fragmentsAllowed]), let text = String(data: d, encoding: .utf8) else { return "null" }
        return text
    }
    private func load() throws -> String {
        if storeError { throw CocoaError(.fileReadCorruptFile) }
        guard FileManager.default.fileExists(atPath: storeURL.path) else { return "" }
        return try String(contentsOf: storeURL, encoding: .utf8)
    }
    private func save(_ raw: String) -> Bool {
        guard !storeError, raw.utf8.count <= 20_000_000, let d = raw.data(using: .utf8),
              let obj = try? JSONSerialization.jsonObject(with: d) as? [String:Any], obj["weeks"] is [[String:Any]] else { return false }
        do {
            try FileManager.default.createDirectory(at: storeURL.deletingLastPathComponent(), withIntermediateDirectories: true)
            try d.write(to: storeURL, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
            reschedule(obj)
            return true
        } catch { return false }
    }
    private func state() -> [String:Any] {
        guard let raw = try? load(), let data = raw.data(using: .utf8), let obj = try? JSONSerialization.jsonObject(with:data) as? [String:Any] else { return [:] }
        return obj
    }
    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard local(frame), prompt.hasPrefix("NityDo:") else { completionHandler(nil); return }
        switch String(prompt.dropFirst(7)) {
        case "load":
            do { completionHandler(try load()) } catch { storeError = true; completionHandler(nil) }
        case "save": completionHandler(save(defaultText ?? "") ? "true" : "false")
        case "status": completionHandler(json(["permission":granted,"exact":true,"dnd":false,"volume":0,"max":0]))
        default: completionHandler(nil)
        }
    }
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        let url = navigationAction.request.url
        decisionHandler(url?.isFileURL == true && url?.lastPathComponent == "index.html" ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        ready = true
        #if DEBUG
        if ProcessInfo.processInfo.environment["NITYDO_SMOKE"] == "1" {
            smokeTest()
            return
        }
        #endif
        updatePermission()
        if !UserDefaults.standard.bool(forKey:"initialNotificationPrompt") {
            UserDefaults.standard.set(true,forKey:"initialNotificationPrompt")
            center.getNotificationSettings { settings in
                DispatchQueue.main.async { if settings.authorizationStatus == .notDetermined { self.requestNotifications() } }
            }
        }
    }
    #if DEBUG
    private func smokeTest() {
        let test = """
        (() => { const before = PlanCycleStore.load(); if (typeof before !== 'string') throw Error('load');
        if (!document.querySelector('h1') || !document.querySelector('#nav button')) throw Error('UI');
        if (!transaction(x => { x.weeks.push({id:'smoke',name:'تست',date:'',days:blankDays(),groupId:'',startDate:'2026-12-19',dayCount:7}); })) throw Error('save');
        if (!JSON.parse(PlanCycleStore.load()).weeks.some(x=>x.id==='smoke')) throw Error('native readback');
        return 'PASS'; })()
        """
        web.evaluateJavaScript(test) { result,error in
            do {
                guard error == nil, result as? String == "PASS" else { throw CocoaError(.fileReadCorruptFile) }
                let folder = self.storeURL.deletingLastPathComponent()
                try ReportWriter.pdf("NityDo\nگزارش عملکرد").write(to:folder.appendingPathComponent("smoke.pdf"))
                try ReportWriter.xlsx("[[\"نام\",\"زمان\"],[\"کار\",120]]").write(to:folder.appendingPathComponent("smoke.xlsx"))
                try Data("PASS".utf8).write(to:folder.appendingPathComponent("smoke-result.txt"))
            } catch { NSLog("NITYDO SMOKE FAILED: %@",String(describing:error)) }
        }
    }
    #endif
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard local(message.frameInfo), let body = message.body as? [String:Any], let method = body["method"] as? String else { return }
        let args = body["args"] as? [Any] ?? []
        switch method {
        case "chrome":
            light = args.first as? Bool ?? false
            let color: UIColor = light ? .white : .black
            view.backgroundColor = color; web.backgroundColor = color; web.scrollView.backgroundColor = color
            setNeedsStatusBarAppearanceUpdate()
        case "copy": UIPasteboard.general.string = args.first as? String
        case "openSocial":
            let urls = ["https://t.me/Arsalanity","https://www.instagram.com/Arsalanity/","https://www.youtube.com/@Arsalanity"]
            if let i = args.first as? Int, urls.indices.contains(i), let url = URL(string:urls[i]) { UIApplication.shared.open(url) }
        case "exportFile": if args.count == 2, let name = args[0] as? String, let raw = args[1] as? String { export(name,raw) }
        case "importFile": pickBackup()
        case "requestNotify": requestNotifications()
        case "settings": if let url = URL(string:UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
        case "testNotification":
            if granted { let obj = state(); let content = UNMutableNotificationContent(); content.title = "NityDo"; content.body = obj["lang"] as? String == "en" ? "Your task reminders are ready." : "یادآوری تسک‌ها آماده است."; applySound(content,obj); center.add(UNNotificationRequest(identifier:"nitydo.test",content:content,trigger:UNTimeIntervalNotificationTrigger(timeInterval:1,repeats:false))) }
        case "haptic":
            if let level = args.first as? Int, level > 0 { UIImpactFeedbackGenerator(style: level == 1 ? .light : level == 2 ? .medium : .heavy).impactOccurred() }
        default: break
        }
    }
    @objc private func becameActive() { updatePermission() }
    private func requestNotifications() {
        if authorizedStatus == .denied || granted { if let url = URL(string:UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }; return }
        center.requestAuthorization(options:[.alert,.sound,.badge]) { ok,_ in
            DispatchQueue.main.async {
                if ok { self.granted = true; self.js("notificationPermissionGranted()") }
                self.updatePermission()
            }
        }
    }
    private func updatePermission() {
        center.getNotificationSettings { s in
            DispatchQueue.main.async {
                self.authorizedStatus = s.authorizationStatus
                self.granted = [.authorized,.provisional,.ephemeral].contains(s.authorizationStatus)
                self.reschedule(self.state())
                self.js("if(typeof refreshNotificationSettings==='function'){refreshNotificationSettings();if(screen==='home')home()}")
            }
        }
    }
    private func applySound(_ content: UNMutableNotificationContent,_ obj:[String:Any]) {
        let prefs = obj["notify"] as? [String:Any] ?? [:]
        if prefs["sound"] as? String == "sound" { content.sound = .default }
    }
    private func reschedule(_ obj:[String:Any]) {
        scheduleGeneration += 1
        let generation = scheduleGeneration
        let prefs = obj["notify"] as? [String:Any] ?? [:]
        let enabled = granted && (prefs["enabled"] as? Bool == true)
        let events = enabled ? reminderEvents(obj) : []
        center.getPendingNotificationRequests { requests in
            DispatchQueue.main.async {
                guard generation == self.scheduleGeneration else { return }
                self.center.removePendingNotificationRequests(withIdentifiers: requests.map(\.identifier).filter{$0.hasPrefix("nitydo.task.")})
                for (i,event) in events.prefix(60).enumerated() {
                    let content = UNMutableNotificationContent()
                    content.title = event.title
                    content.body = event.week + " · " + (obj["lang"] as? String == "en" ? "Time to start" : "وقت شروع تسک")
                    self.applySound(content,obj)
                    let calendar = Calendar(identifier:.gregorian)
                    var components = calendar.dateComponents([.year,.month,.day,.hour,.minute,.second],from:event.at)
                    components.calendar = calendar
                    let trigger = UNCalendarNotificationTrigger(dateMatching:components,repeats:false)
                    self.center.add(UNNotificationRequest(identifier:"nitydo.task.\(generation).\(i)",content:content,trigger:trigger))
                }
            }
        }
    }
    private func reminderEvents(_ obj:[String:Any]) -> [(at:Date,title:String,week:String)] {
        var cal = Calendar(identifier:.gregorian); cal.timeZone = .current
        let formatter = DateFormatter(); formatter.calendar = cal; formatter.locale = Locale(identifier:"en_US_POSIX"); formatter.timeZone = .current; formatter.dateFormat = "yyyy-MM-dd"; formatter.isLenient = false
        var result:[(at:Date,title:String,week:String)] = []
        for w in obj["weeks"] as? [[String:Any]] ?? [] {
            guard let startString = w["startDate"] as? String, let start = formatter.date(from:startString),
                  let days = w["days"] as? [[String:Any]], days.count == 7 else { continue }
            for i in 0..<max(1,min(7,w["dayCount"] as? Int ?? 7)) {
                guard let date = cal.date(byAdding:.day,value:i,to:start) else { continue }
                let idx = cal.component(.weekday,from:date) % 7
                for task in days[idx]["tasks"] as? [[String:Any]] ?? [] {
                    guard task["done"] as? Bool != true, let title = task["title"] as? String, !title.isEmpty,
                          let raw = task["time"] as? String else { continue }
                    let time = raw.map { $0.wholeNumberValue.map(String.init) ?? String($0) }.joined().trimmingCharacters(in:.whitespaces)
                    guard let regex = try? NSRegularExpression(pattern:"^([0-9]{1,2}):([0-9]{2})"),
                        let m = regex.firstMatch(in:time,range:NSRange(time.startIndex...,in:time)),
                        let hr = Range(m.range(at:1),in:time), let mr = Range(m.range(at:2),in:time),
                        let h = Int(time[hr]), let min = Int(time[mr]), h < 24, min < 60,
                        let when = cal.date(bySettingHour:h,minute:min,second:0,of:date), when > Date() else { continue }
                    result.append((when,title,w["name"] as? String ?? "NityDo"))
                }
            }
        }
        return result.sorted{$0.at < $1.at}
    }
    func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        completionHandler([.banner,.list,.sound])
        DispatchQueue.main.async { self.reschedule(self.state()) }
    }
    private func pickBackup() {
        let picker = UIDocumentPickerViewController(forOpeningContentTypes:[.json,.plainText],asCopy:true)
        picker.delegate = self; present(picker,animated:true)
    }
    private func export(_ name:String,_ raw:String) {
        guard exportPending == nil else { return }
        let safe = (name as NSString).lastPathComponent
        guard !safe.isEmpty, safe != ".", safe != ".." else { return }
        do {
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString,isDirectory:true)
            try FileManager.default.createDirectory(at:folder,withIntermediateDirectories:true)
            let url = folder.appendingPathComponent(safe)
            let data:Data
            switch url.pathExtension.lowercased() {
            case "pdf": data = ReportWriter.pdf(raw)
            case "xlsx": data = try ReportWriter.xlsx(raw)
            default: data = Data(raw.utf8)
            }
            try data.write(to:url,options:.atomic)
            exportPending = url
            let picker = UIDocumentPickerViewController(forExporting:[url],asCopy:true)
            picker.delegate = self; present(picker,animated:true)
        } catch { js("exportResult(false,\(json(safe)))") }
    }
    func documentPicker(_ controller:UIDocumentPickerViewController,didPickDocumentsAt urls:[URL]) {
        if let pending = exportPending {
            exportPending = nil
            js("exportResult(true,\(json(pending.lastPathComponent)))")
            try? FileManager.default.removeItem(at:pending.deletingLastPathComponent())
            return
        }
        guard let url = urls.first else { return }
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        do {
            let data = try Data(contentsOf:url)
            guard data.count <= 20_000_000, let raw = String(data:data,encoding:.utf8) else { throw CocoaError(.fileReadCorruptFile) }
            js("receiveBackup(\(json(raw)))")
        } catch { js("error(db.lang==='en'?'Invalid backup file':'فایل پشتیبان معتبر نیست.')") }
    }
    func documentPickerWasCancelled(_ controller:UIDocumentPickerViewController) {
        if let pending = exportPending { exportPending = nil; try? FileManager.default.removeItem(at:pending.deletingLastPathComponent()) }
    }
}
