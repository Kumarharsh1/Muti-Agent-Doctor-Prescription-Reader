// Made-up data for the demo. No real patient or doctor.
const med = (name, strength, dose, frequency, duration, instructions, times, unclear = false) =>
  ({ name, strength, dose, frequency, duration, instructions, times, unclear });

const build = (t) => ({
  sample: true,
  read: {
    patient: t.patient, prescriber: t.prescriber, date: '',
    medicines: [
      med('Paracetamol', '500 mg', t.oneTab, t.thrice, t.d3, t.food, ['morning', 'afternoon', 'night']),
      med('Cetirizine', '10 mg', t.oneTab, t.bed, t.d5, t.drowsy, ['night']),
      med(t.unreadable, '', '5 ml', t.twice, t.unclear, '', [], true),
    ],
    other_notes: [t.fluids],
  },
  review: { summary: t.summary, observations: t.observations, questions: t.questions },
});

export const SAMPLES = {
  en: build({
    patient: 'Sample Patient', prescriber: 'Sample Doctor', oneTab: '1 tablet', thrice: 'Three times a day (1-1-1)', d3: '3 days',
    food: 'After food', bed: 'At bedtime', d5: '5 days', drowsy: 'May cause sleepiness', unreadable: 'Syrup (name unclear)',
    twice: 'Twice a day', unclear: 'unclear', fluids: 'Drink plenty of fluids',
    summary: 'This sample lists two tablets and one syrup. The syrup name and its duration cannot be read.',
    observations: [
      { level: 'check', text: 'The syrup name is unreadable. Ask before taking it.' },
      { level: 'check', text: 'Check that no other medicine you take also contains paracetamol.' },
      { level: 'note', text: 'Cetirizine can make some people sleepy.' },
    ],
    questions: ['What is the name of the syrup?', 'For how many days should I take the syrup?'],
  }),
  hi: build({
    patient: 'नमूना मरीज़', prescriber: 'नमूना डॉक्टर', oneTab: '1 गोली', thrice: 'दिन में तीन बार (1-1-1)', d3: '3 दिन',
    food: 'खाने के बाद', bed: 'सोते समय', d5: '5 दिन', drowsy: 'नींद आ सकती है', unreadable: 'सिरप (नाम अस्पष्ट)',
    twice: 'दिन में दो बार', unclear: 'अस्पष्ट', fluids: 'खूब तरल पदार्थ पिएँ',
    summary: 'इस नमूने में दो गोलियाँ और एक सिरप है। सिरप का नाम और अवधि पढ़ी नहीं जा सकती।',
    observations: [
      { level: 'check', text: 'सिरप का नाम पढ़ा नहीं जा रहा। लेने से पहले पूछें।' },
      { level: 'check', text: 'जाँच लें कि आपकी किसी और दवा में भी पैरासिटामोल न हो।' },
      { level: 'note', text: 'सेटिरिज़िन से कुछ लोगों को नींद आ सकती है।' },
    ],
    questions: ['सिरप का नाम क्या है?', 'सिरप कितने दिन लेना है?'],
  }),
  fr: build({
    patient: 'Patient fictif', prescriber: 'Médecin fictif', oneTab: '1 comprimé', thrice: 'Trois fois par jour (1-1-1)', d3: '3 jours',
    food: 'Après le repas', bed: 'Au coucher', d5: '5 jours', drowsy: 'Peut provoquer une somnolence', unreadable: 'Sirop (nom illisible)',
    twice: 'Deux fois par jour', unclear: 'illisible', fluids: 'Buvez beaucoup de liquides',
    summary: 'Cet exemple contient deux comprimés et un sirop. Le nom et la durée du sirop sont illisibles.',
    observations: [
      { level: 'check', text: 'Le nom du sirop est illisible. Demandez avant de le prendre.' },
      { level: 'check', text: "Vérifiez qu'aucun autre de vos médicaments ne contient du paracétamol." },
      { level: 'note', text: 'La cétirizine peut provoquer une somnolence.' },
    ],
    questions: ['Quel est le nom du sirop ?', 'Pendant combien de jours dois-je le prendre ?'],
  }),
};
