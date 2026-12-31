(() => {
  'use strict';

  const schema = 'http://schemas.openxmlformats.org/';
  const word = schema + 'wordprocessingml/2006/main';
  const office = schema + 'officeDocument/2006/relationships/';
  const mime = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  const themes = [
    { accent: '0A635D', first: 'project' },
    { accent: '833924', first: 'education', centred: true },
    { accent: '264874', first: 'availability' }
  ];

  // Text is never used as markup, a filename, a field code or a relationship.
  const escape = value => value
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

  function paragraph(style, line) {
    const content = line.split('\t').map(part =>
      '<w:t xml:space="preserve">' + escape(part) + '</w:t>').join('<w:tab/>');
    return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/></w:pPr><w:r>' + content + '</w:r></w:p>';
  }

  const lines = text => text.split(/\r\n?|\n/);
  // Match the CV preview when pasted text contains runs of empty rows. Letter
  // drafts have their own paragraph handling so all their line breaks survive.
  const paragraphs = (style, text) => lines(text)
    .filter((line, i, rows) => !i || line.trim() || rows[i - 1].trim())
    .map(line => paragraph(style, line)).join('');

  function resume(fields, theme) {
    const [name, contact, city, role, education, availability, skills, project] = fields;
    const sections = {
      project: ['Projects and experience', project],
      education: ['Education', education],
      skills: ['Skills', skills],
      availability: ['Availability', availability]
    };
    const order = [theme.first, ...Object.keys(sections).filter(key => key !== theme.first)];
    const location = [city, contact].filter(Boolean).join('   /   ');
    const header = [['Title', name], ['Subtitle', role], ['Contact', location]]
      .filter(([, value]) => value).map(([style, value]) => paragraphs(style, value)).join('');
    return header + order.map(key => {
      const [heading, value] = sections[key];
      return value ? paragraph('Heading1', heading) + paragraphs('Normal', value) : '';
    }).join('');
  }

  function application(text) {
    // Keep the applicant's draft intact, including their own salutation and sign-off.
    return lines(text).map(line =>
      paragraph(/^\s*(subject|re)\s*:/i.test(line) ? 'Subject' : 'Letter', line)).join('');
  }

  function styles({accent, centred}) {
    const font = centred ? 'Times New Roman' : 'Calibri';
    const centre = centred ? '<w:jc w:val="center"/>' : '';
    const rule = '<w:pBdr><w:bottom w:val="single" w:sz="7" w:space="4" w:color="' + accent + '"/></w:pBdr>';
    const keep = '<w:keepNext/>';
    function style(id, title, properties, size, color, bold = false) {
      const base = id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/>';
      return '<w:style w:type="paragraph" w:styleId="' + id + '"' +
        (id === 'Normal' ? ' w:default="1"' : '') + '><w:name w:val="' + title + '"/>' + base +
        '<w:next w:val="Normal"/><w:qFormat/><w:pPr>' + properties + '</w:pPr>' +
        '<w:rPr><w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>' +
        (bold ? '<w:b/><w:bCs/>' : '') + '<w:color w:val="' + color + '"/>' +
        '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/></w:rPr></w:style>';
    }
    return '<w:styles xmlns:w="' + word + '">' +
      style('Normal', 'Normal', '<w:widowControl/><w:spacing w:after="55" w:line="285" w:lineRule="auto"/>', centred ? 23 : 22, '1D3041') +
      style('Title', 'Title', keep + '<w:spacing w:after="35"/>' + centre, 48, '182E3C', true) +
      style('Subtitle', 'Subtitle', keep + '<w:spacing w:after="80"/>' + centre, 27, accent, true) +
      style('Contact', 'Contact', rule + '<w:spacing w:after="140"/>' + centre, 21, '425467') +
      style('Heading1', 'heading 1', keep + '<w:spacing w:before="182" w:after="68"/><w:outlineLvl w:val="0"/>', 25, accent, true) +
      style('Subject', 'Subject', keep + rule + '<w:spacing w:after="130"/>', 26, accent, true) +
      style('Letter', 'Letter', '<w:spacing w:after="0" w:line="310" w:lineRule="auto"/>', centred ? 24 : 23, '1D3041') +
      '</w:styles>';
  }

  function relationship(type, target) {
    return '<Relationships xmlns="' + schema + 'package/2006/relationships">' +
      '<Relationship Id="rId1" Type="' + office + type + '" Target="' + target + '"/></Relationships>';
  }

  window.partTimeWord = async ({fields = [], letter = '', design = 0}) => {
    if (!window.JSZip) throw new Error('Word export unavailable. Reload the page and try again.');
    const theme = themes[Number(design)] || themes[0];
    const draft = String(letter ?? '');
    const data = Array.from({length: 8}, (_, i) => String(fields[i] ?? '').trim());
    const body = draft.trim() ? application(draft) : resume(data, theme);
    if (!body) throw new Error('Enter your details before downloading.');
    const zip = new window.JSZip();
    zip.file('[Content_Types].xml', '<Types xmlns="' + schema + 'package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="' + mime + '.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="' + mime + '.styles+xml"/></Types>');
    zip.file('_rels/.rels', relationship('officeDocument', 'word/document.xml'));
    zip.file('word/_rels/document.xml.rels', relationship('styles', 'styles.xml'));
    zip.file('word/styles.xml', styles(theme));
    // A4 in twentieths of a point. Ordinary flowing paragraphs can span any number of pages.
    zip.file('word/document.xml', '<w:document xmlns:w="' + word + '"><w:body>' + body +
      '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1020" w:right="1134" w:bottom="1020" w:left="1134" w:header="550" w:footer="550" w:gutter="0"/>' +
      '</w:sectPr></w:body></w:document>');
    return zip.generateAsync({type: 'blob', mimeType: mime + '.document', compression: 'DEFLATE'});
  };
})();
