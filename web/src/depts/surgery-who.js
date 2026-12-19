/* ===== WHO Surgical Safety Checklist as data (W3 Session B), for the Surgery pack =====
   Short wording of our own, faithful to the content of the WHO checklist (2009 edition); not WHO's verbatim text.
   items: {key, label, options:[[value, label]], by?}. `by` = who answers at Time Out / Sign Out.
   Keys are stored in D.surg.checks[].items, so never rename one. Options carry 'na' only where the WHO form has it,
   except so_spec (specimen labelling), where "not applicable" (no specimen) is an app addition. */
const SURG_WHO = (() => {
  const YES = [['yes', 'Yes']], YES_NA = [['yes', 'Yes'], ['na', 'Not applicable']];
  return {
    name: 'WHO Surgical Safety Checklist',
    src: 'WHO Surgical Safety Checklist, revised 1/2009 (c) WHO; Haynes AB et al. N Engl J Med 2009;360:491-9 (PMID 19144931)',
    note: 'Not intended to be comprehensive: WHO encourages local additions and modifications, so follow your hospital\'s form. This is your personal training record, not the hospital\'s legal record.',
    phases: [
      { id: 'signin', title: 'Sign In: before induction of anaesthesia', who: 'With at least the nurse and the anaesthetist', items: [
        { key: 'si_confirm', label: 'Patient has confirmed identity, site, procedure and consent', options: YES },
        { key: 'si_site', label: 'Operation site is marked', options: YES_NA },
        { key: 'si_anaes', label: 'Anaesthesia machine and medicines check is complete', options: YES },
        { key: 'si_oxi', label: 'Pulse oximeter is on the patient and working', options: YES },
        { key: 'si_allergy', label: 'Does the patient have a known allergy?', options: [['no', 'No'], ['yes', 'Yes']] },
        { key: 'si_airway', label: 'Difficult airway or aspiration risk?', options: [['no', 'No'], ['yes', 'Yes, and equipment and help are available']] },
        { key: 'si_blood', label: 'Risk of more than 500 ml blood loss (7 ml/kg in children)?', options: [['no', 'No'], ['yes', 'Yes, and two IV lines or central access and fluids are planned']] }
      ] },
      { id: 'timeout', title: 'Time Out: before skin incision', who: 'With the nurse, anaesthetist and surgeon', items: [
        { key: 'to_team', label: 'All team members have introduced themselves by name and role', options: YES },
        { key: 'to_confirm', label: 'Patient\'s name, procedure and incision site are confirmed', options: YES },
        { key: 'to_abx', label: 'Antibiotic prophylaxis given within the last 60 minutes', options: YES_NA },
        { key: 'to_surg', by: 'Surgeon', label: 'Critical or unexpected steps, duration and expected blood loss discussed', options: YES },
        { key: 'to_anaes', by: 'Anaesthetist', label: 'Patient-specific concerns discussed', options: YES },
        { key: 'to_sterile', by: 'Nursing team', label: 'Sterility confirmed, including indicator results', options: YES },
        { key: 'to_equip', by: 'Nursing team', label: 'Equipment issues or other concerns discussed', options: YES },
        { key: 'to_imaging', label: 'Essential imaging is displayed', options: YES_NA }
      ] },
      { id: 'signout', title: 'Sign Out: before the patient leaves the OT', who: 'With the nurse, anaesthetist and surgeon', items: [
        { key: 'so_proc', by: 'Nurse, aloud', label: 'Name of the procedure recorded', options: YES },
        { key: 'so_counts', by: 'Nurse, aloud', label: 'Instrument, sponge and needle counts complete', options: YES },
        /* 'na' here is an app addition (the WHO form has no "not applicable" box for specimens) */
        { key: 'so_spec', by: 'Nurse, aloud', label: 'Specimen labels read aloud, including the patient\'s name', options: [['yes', 'Yes'], ['na', 'Not applicable: no specimen']] },
        { key: 'so_equip', by: 'Nurse, aloud', label: 'Equipment problems to be addressed reviewed', options: YES },
        { key: 'so_recovery', by: 'Surgeon, anaesthetist and nurse', label: 'Key concerns for recovery and management discussed', options: YES }
      ] }
    ]
  };
})();

if (typeof module !== 'undefined') module.exports = { SURG_WHO };
