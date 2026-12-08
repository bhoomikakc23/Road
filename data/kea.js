// SOURCE 2: KEA Course List PDF - 199 entries transcribed from the project specification.
// Serial numbers below follow the order given in the spec (1-199).
// VERIFY every serial number, institution type and description against the PDF (pages 1-5).
const DOC = 'KEA Course List (PDF)';

const GROUPS = [
  { type: 'DEGREE', category: 'Degree', items: ['B Com','B Sc','BA','BACHELOR OF MUSIC','BBA','BBS','BCA','BFA','BFSc','BSW','INTEGRATED B Sc','INTEGRATED BA','M Com','M Sc','MA','MSW'] },
  { type: 'MEDICAL', category: 'Medical', items: ['Ayurveda PG','Bachelor of Physio Therapy','BAMS','BDS','BHMS','BLT','BNYS','BPT','BUMS','DA','DFM (FORENSIC)','DM','DOMS (OPTHOLMOLOGY)','Master of Public Health','MBBS','MD','MDS','MHA(HEALTH)','MPT','MS (Medical)','MVSC','Pharm D Post baccalaureate','Pharma D'] },
  { type: 'PHD', category: 'PhD', items: ['PHD'] },
  { type: 'PROFESSIONAL', category: 'Professional', items: ['Advanced Diploma Courses','Allied health science','ANM','B Com LLB','B Desgn','B Ed','B PEd','B Pharma','B Plan','B Sc (Nursing)','B Voc','BA LLB','BBA LLB','BBT','BCJ','BHA','BHM','BLS','BNg','BPA','BPH','BSc Ed','BTA','BTH','BTTM','BVA','BVOC','BVSC','BVSc and AH','CANS','CARDIOLOGY TECHNICIAN','CAT','CCARDIO','CCTC','CECG','CEPT','CHI','CHT','CLT','CMLT','CMXT','COT','COTT','CRA','CRI','CRUST','CTT','D Ed','D Pharma','DAM','DANS','DBBT','DCARDIO','DCBR','DCRE','DDHY','DDIALY','DDRA','DDTH','DEAIE','DECG','DECSE(MR)','DENTAL HYGENIST','DEPT','DFEM','DHA','DHFSM','DHI','DHLS','DHLST','DHMCT','Diploma Courses','DMIT','DMLT','DMRD','DMRT','DMST','DMSY','DMXT','DO','DOA','DOM','DOT','DOTT','DPM','DPMT','DPT','DREST','DRGA','DRTT','DRUST','DSE','DSME','DSWMECH','DTCD','DTE','DTT','DVR','FWT','GNM (NURSING)','IMA','IMSC','Integrated MBA','ITI Courses','LLB','LLM','M Desgn','M Ed','M PED','M Pharma','M Phil','M Sc (NURSING)','Master in Marketing','Master of International Business','MBA','MBE','MBS','MCA','MCJ','MFA','MFM','MHM – Master of Hotel Management','MHM – Master of Hospital Management','MHRD','MIT','MLT','MMS','MPA','MPH','MPHA','MPHW','MPVA','MRM','MRMLV','MS (Professional)','MTA','NST','PBBSC(NURSING)','PMOA','Post Graduation Diploma Courses','SDEBM','SDECN','SDECP','SDEES','SDEIE','SDETV','UGDPET'] },
  { type: 'TECHNICAL', category: 'Technical', items: ['Aircraft Maintenance Engieering','B Arch','B Tech','BE','BFT','INTEGRATED ENGINEERING B TECH','M Arch','M Tech','ME','MFT','MS (Technical)','MSIT'] }
];

// Obvious spelling fixes go in displayName only; originalName is never changed.
const DISPLAY = {
  'Aircraft Maintenance Engieering': 'Aircraft Maintenance Engineering',
  'DENTAL HYGENIST': 'DENTAL HYGIENIST',
  'DOMS (OPTHOLMOLOGY)': 'DOMS (OPHTHALMOLOGY)'
};

// Short all-letter names are treated as abbreviations (searchable by abbreviation).
const isAbbr = n => /^[A-Za-z]{2,10}$/.test(n) && /[A-Z]{2}/.test(n);

function build() {
  const out = []; let serial = 0;
  GROUPS.forEach(g => g.items.forEach(name => {
    serial += 1;
    out.push({
      recordId: `KEA-${String(serial).padStart(3, '0')}`,
      sourceKey: 'KEA_PDF',
      isSourceRecord: true,
      originalSerialNumber: serial,
      originalName: name,
      originalDescription: '',            // PDF descriptions: fill from the PDF (blank if blank there)
      displayName: DISPLAY[name] || name,
      abbreviation: isAbbr(name) ? name : '',
      educationLevel: 'After 12th',
      category: g.category,
      institutionType: g.type,
      sourceDocument: DOC,
      verificationStatus: 'source-only'
    });
  }));
  return out;
}
module.exports = { build, GROUPS, DOC };
