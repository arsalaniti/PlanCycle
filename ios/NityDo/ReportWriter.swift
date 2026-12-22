import UIKit
import CoreText

enum ReportWriter {
    static func pdf(_ raw: String) -> Data {
        let page = CGRect(x:0,y:0,width:595,height:842)
        let bounds = CGRect(x:36,y:36,width:523,height:770)
        let style = NSMutableParagraphStyle()
        style.baseWritingDirection = .natural
        style.alignment = .natural
        style.lineSpacing = 4
        let text = NSAttributedString(string:raw.isEmpty ? "NityDo" : raw,attributes:[.font:UIFont.systemFont(ofSize:13),.foregroundColor:UIColor.black,.paragraphStyle:style])
        let framesetter = CTFramesetterCreateWithAttributedString(text)
        let path = CGPath(rect:bounds,transform:nil)
        return UIGraphicsPDFRenderer(bounds:page).pdfData { context in
            var start = 0
            repeat {
                context.beginPage()
                let frame = CTFramesetterCreateFrame(framesetter,CFRange(location:start,length:0),path,nil)
                let cg = context.cgContext
                cg.saveGState(); cg.textMatrix = .identity
                cg.translateBy(x:0,y:page.height); cg.scaleBy(x:1,y:-1)
                CTFrameDraw(frame,cg); cg.restoreGState()
                let count = CTFrameGetVisibleStringRange(frame).length
                if count <= 0 { break }
                start += count
            } while start < text.length
        }
    }
    private static func xml(_ value:String) -> String {
        String(String.UnicodeScalarView(value.unicodeScalars.filter{$0.value == 9 || $0.value == 10 || $0.value == 13 || ($0.value >= 32 && $0.value != 0xfffe && $0.value != 0xffff)}))
            .replacingOccurrences(of:"&",with:"&amp;").replacingOccurrences(of:"<",with:"&lt;").replacingOccurrences(of:">",with:"&gt;").replacingOccurrences(of:"\"",with:"&quot;")
    }
    private static let header = "<?xml version='1.0' encoding='UTF-8' standalone='yes'?>"
    static func xlsx(_ raw:String) throws -> Data {
        guard let rows = try JSONSerialization.jsonObject(with:Data(raw.utf8)) as? [[Any]] else { throw CocoaError(.fileReadCorruptFile) }
        let ns = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
        let rel = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
        let pkg = "http://schemas.openxmlformats.org/package/2006/relationships"
        var sheet = header+"<worksheet xmlns='\(ns)'><sheetViews><sheetView rightToLeft='1' workbookViewId='0'/></sheetViews><cols><col min='1' max='3' width='22' customWidth='1'/><col min='4' max='4' width='65' customWidth='1'/><col min='5' max='9' width='15' customWidth='1'/><col min='10' max='10' width='50' customWidth='1'/></cols><sheetData>"
        for (r,row) in rows.enumerated() {
            sheet += "<row r='\(r+1)'>"
            for (c,cell) in row.enumerated() {
                let col = String(UnicodeScalar(65+c) ?? UnicodeScalar(65)!)
                let ref = col+String(r+1)
                if let num = cell as? NSNumber { sheet += "<c r='\(ref)'><v>\(num)</v></c>" }
                else { sheet += "<c r='\(ref)' t='inlineStr'><is><t xml:space='preserve'>\(xml(cell is NSNull ? "" : String(describing:cell)))</t></is></c>" }
            }
            sheet += "</row>"
        }
        sheet += "</sheetData></worksheet>"
        return try zip([
            ("[Content_Types].xml",header+"<Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/><Default Extension='xml' ContentType='application/xml'/><Override PartName='/xl/workbook.xml' ContentType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'/><Override PartName='/xl/worksheets/sheet1.xml' ContentType='application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml'/></Types>"),
            ("_rels/.rels",header+"<Relationships xmlns='\(pkg)'><Relationship Id='rId1' Type='\(rel)/officeDocument' Target='xl/workbook.xml'/></Relationships>"),
            ("xl/workbook.xml",header+"<workbook xmlns='\(ns)' xmlns:r='\(rel)'><sheets><sheet name='NityDo' sheetId='1' r:id='rId1'/></sheets></workbook>"),
            ("xl/_rels/workbook.xml.rels",header+"<Relationships xmlns='\(pkg)'><Relationship Id='rId1' Type='\(rel)/worksheet' Target='worksheets/sheet1.xml'/></Relationships>"),
            ("xl/worksheets/sheet1.xml",sheet)
        ])
    }
    private static func crc(_ d:Data) -> UInt32 {
        var c:UInt32 = 0xffffffff
        for byte in d {
            c ^= UInt32(byte)
            for _ in 0..<8 { c = (c >> 1) ^ ((c & 1) == 1 ? 0xedb88320 : 0) }
        }
        return c ^ 0xffffffff
    }
    private static func zip(_ entries:[(String,String)]) throws -> Data {
        var all = Data(), central = Data()
        for (name,content) in entries {
            let n = Data(name.utf8), d = Data(content.utf8)
            guard d.count < Int(UInt32.max), n.count < Int(UInt16.max), all.count < Int(UInt32.max) else { throw CocoaError(.fileWriteOutOfSpace) }
            let size = UInt32(d.count), checksum = crc(d), offset = UInt32(all.count), len = UInt16(n.count)
            all.le(UInt32(0x04034b50)); all.le(UInt16(20)); all.le(UInt16(0)); all.le(UInt16(0)); all.le(UInt16(0)); all.le(UInt16(33)); all.le(checksum); all.le(size); all.le(size); all.le(len); all.le(UInt16(0)); all.append(n); all.append(d)
            central.le(UInt32(0x02014b50)); central.le(UInt16(20)); central.le(UInt16(20)); central.le(UInt16(0)); central.le(UInt16(0)); central.le(UInt16(0)); central.le(UInt16(33)); central.le(checksum); central.le(size); central.le(size); central.le(len); central.le(UInt16(0)); central.le(UInt16(0)); central.le(UInt16(0)); central.le(UInt16(0)); central.le(UInt32(0)); central.le(offset); central.append(n)
        }
        let offset = UInt32(all.count); all.append(central)
        all.le(UInt32(0x06054b50)); all.le(UInt16(0)); all.le(UInt16(0)); all.le(UInt16(entries.count)); all.le(UInt16(entries.count)); all.le(UInt32(central.count)); all.le(offset); all.le(UInt16(0))
        return all
    }
}
private extension Data {
    mutating func le<T:FixedWidthInteger>(_ x:T) {
        var v = x.littleEndian
        Swift.withUnsafeBytes(of:&v) { append(contentsOf:$0) }
    }
}
