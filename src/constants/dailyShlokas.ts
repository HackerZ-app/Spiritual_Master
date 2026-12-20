export type ShlokaSource =
  | 'Bhagavad-gita'
  | 'Srimad-Bhagavatam'
  | 'Sri Siksastakam';

export interface ShlokaEntry {
  id: string;
  source: ShlokaSource;
  reference: string;
  sanskrit: string;
  transliteration: string;
  translation: string;
  reflection: string;
}

/**
 * Curated offline collection of 108 authentic verses across Sri Siksastakam (8),
 * Bhagavad-gita (58), and Srimad-Bhagavatam (42).
 * Sequential daily rotation ensures zero repeats across 108 consecutive Sadhana days.
 */
export const DAILY_SHLOKAS: ShlokaEntry[] = [
  // --- Sri Siksastakam (All 8 Verses) ---
  {
    id: 'siksastakam_1',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 1',
    sanskrit:
      'चेतोदर्पणमार्जनं भवमहादावाग्निनिर्वापणं\nश्रेयःकैरवचन्द्रिकावितरणं विद्यावधूजीवनम् ।',
    transliteration:
      'ceto-darpaṇa-mārjanaṁ bhava-mahā-dāvāgni-nirvāpaṇaṁ\nśreyaḥ-kairava-candrikā-vitaraṇaṁ vidyā-vadhū-jīvanam',
    translation:
      'Glory to the chanting of Sri Krishna’s Holy Name, which cleanses the mirror of the heart and extinguishes the blazing forest fire of material existence.',
    reflection:
      'Let each round today gently wash dust from the mirror of your mind.',
  },
  {
    id: 'siksastakam_2',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 2',
    sanskrit:
      'नाम्नामकारि बहुधा निजसर्वशक्ति-\nस्तत्रार्पिता नियमितः स्मरणे न कालः ।',
    transliteration:
      'nāmnām akāri bahudhā nija-sarva-śaktis\ntatrārpitā niyamitaḥ smaraṇe na kālaḥ',
    translation:
      'O my Lord, Your Holy Name alone can render all benediction to living beings, and there are no hard and fast rules of time or place for chanting.',
    reflection:
      'Remember that the Holy Name is accessible in every breath and moment.',
  },
  {
    id: 'siksastakam_3',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 3',
    sanskrit:
      'तृणादपि सुनीचेन तरोरपि सहिष्णुना ।\nअमानिना मानदेन कीर्तनीयः सदा हरिः ॥',
    transliteration:
      'tṛṇād api sunīcena taror api sahiṣṇunā\namāninā mānadena kīrtanīyaḥ sadā hariḥ',
    translation:
      'One should chant the Holy Name in a humble state of mind, feeling lower than a blade of grass, more tolerant than a tree, and offering all respect to others.',
    reflection:
      'Bring quiet humility and patience into one conversation today.',
  },
  {
    id: 'siksastakam_4',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 4',
    sanskrit:
      'न धनं न जनं न सुन्दरीं कवितां वा जगदीश कामये ।\nमम जन्मनि जन्मनीश्वरे भवताद्भक्तिरहैतुकी त्वयि ॥',
    transliteration:
      'na dhanaṁ na janaṁ na sundarīṁ kavitāṁ vā jagad-īśa kāmaye\nmama janmani janmanīśvare bhavatād bhaktir ahaitukī tvayi',
    translation:
      'O Lord of the universe, I do not desire wealth, followers, or worldly praise. My only prayer is for motiveless devotional service to You, birth after birth.',
    reflection:
      'Offer today’s rounds purely as love, asking for nothing in return.',
  },
  {
    id: 'siksastakam_5',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 5',
    sanskrit:
      'अयि नन्दतनुज किङ्करं पतितं मां विषमे भवाम्बुधौ ।\nकृपया तव पादपङ्कजस्थितधूलिसदृशं विचिन्तय ॥',
    transliteration:
      'ayi nanda-tanuja kiṅkaraṁ patitaṁ māṁ viṣame bhavāmbudhau\nkṛpayā tava pāda-paṅkaja-sthita-dhūli-sadṛśaṁ vicintaya',
    translation:
      'O son of Nanda Maharaja, I am Your eternal servant, yet I have fallen into this ocean of birth and death. Kindly pick me up and place me as an atom of dust at Your lotus feet.',
    reflection:
      'When feeling overwhelmed, take shelter like a trusting child at the Lord’s feet.',
  },
  {
    id: 'siksastakam_6',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 6',
    sanskrit:
      'नयनं गलदश्रुधारया वदनं गद्गदरुद्धया गिरा ।\nपुलकैर्निचितं वपुः कदा तव नामग्रहणे भविष्यति ॥',
    transliteration:
      'nayanaṁ galad-aśru-dhārayā vadanaṁ gadgada-ruddhayā girā\npulakair nicitaṁ vapuḥ kadā tava nāma-grahaṇe bhaviṣyati',
    translation:
      'O my Lord, when will my eyes be decorated with tears of love flowing constantly when I chant Your Holy Name, and when will my voice choke up in devotion?',
    reflection:
      'Slow down on a few beads and listen with genuine longing in your heart.',
  },
  {
    id: 'siksastakam_7',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 7',
    sanskrit:
      'युगायितं निमेषेण चक्षुषा प्रावृषायितम् ।\nशून्यायितं जगत्सर्वं गोविन्दविरहेण मे ॥',
    transliteration:
      'yugāyitaṁ nimeṣeṇa cakṣuṣā prāvṛṣāyitam\nśūnyāyitaṁ jagat sarvaṁ govinda-viraheṇa me',
    translation:
      'O Govinda! Feeling Your separation, I consider a single moment to be like twelve years or more, and the entire world appears vacant without You.',
    reflection:
      'Treat yearning for Krishna as the sweetest fuel for your daily sadhana.',
  },
  {
    id: 'siksastakam_8',
    source: 'Sri Siksastakam',
    reference: 'Siksastakam 8',
    sanskrit:
      'आश्लिष्य वा पादरतां पिनष्टु मामदर्शनान्मर्महतां करोतु वा ।\nयथा तथा वा विदधातु लम्पटो मत्प्राणनाथस्तु स एव नापरः ॥',
    transliteration:
      'āśliṣya vā pāda-ratāṁ pinaṣṭu mām adarśanān marma-hatāṁ karotu vā\nyathā tathā vā vidadhātu lampaṭo mat-prāṇa-nāthas tu sa eva nāparaḥ',
    translation:
      'Whether He embraces me or breaks my heart by not being present before me, He is unconditionally my worshipable Lord and the only master of my life.',
    reflection:
      'Stay faithful to your chanting whether today feels dry or deeply uplifting.',
  },

  // --- Original Bhagavad-gita (12 Verses Preserved) ---
  {
    id: 'bg_2_47',
    source: 'Bhagavad-gita',
    reference: 'BG 2.47',
    sanskrit:
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
    transliteration:
      'karmaṇy evādhikāras te mā phaleṣu kadācana\nmā karma-phala-hetur bhūr mā te saṅgo ’stv akarmaṇi',
    translation:
      'You have a right to perform your prescribed duty, but you are not entitled to the fruits of action. Never be attached to not doing your duty.',
    reflection:
      'Show up faithfully for your daily rounds without obsessing over immediate results.',
  },
  {
    id: 'bg_4_11',
    source: 'Bhagavad-gita',
    reference: 'BG 4.11',
    sanskrit:
      'ये यथा मां प्रपद्यन्ते तांस्तथैव भजाम्यहम् ।\nमम वर्त्मानुवर्तन्ते मनुष्याः पार्थ सर्वशः ॥',
    transliteration:
      'ye yathā māṁ prapadyante tāṁs tathaiva bhajāmy aham\nmama vartmānuvartante manuṣyāḥ pārtha sarvaśaḥ',
    translation:
      'As all surrender unto Me, I reward them accordingly. Everyone follows My path in all respects, O son of Pritha.',
    reflection:
      'Every sincere step you take toward the Lord is met with His loving reciprocation.',
  },
  {
    id: 'bg_6_5',
    source: 'Bhagavad-gita',
    reference: 'BG 6.5',
    sanskrit:
      'उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥',
    transliteration:
      'uddhared ātmanātmānaṁ nātmānam avasādayet\nātmaiva hy ātmano bandhur ātmaiva ripur ātmanaḥ',
    translation:
      'One must deliver oneself with the help of one’s mind, and not degrade oneself. The mind is the friend of the conditioned soul, and its enemy as well.',
    reflection:
      'Train your mind gently with steady chanting so it becomes your greatest ally.',
  },
  {
    id: 'bg_6_35',
    source: 'Bhagavad-gita',
    reference: 'BG 6.35',
    sanskrit:
      'असंशयं महाबाहो मनो दुर्निग्रहं चलम् ।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥',
    transliteration:
      'asaṁśayaṁ mahā-bāho mano durnigrahaṁ calam\nabhyāsena tu kaunteya vairāgyeṇa ca gṛhyate',
    translation:
      'O mighty-armed Arjuna, it is undoubtedly very difficult to curb the restless mind, but it is possible by suitable practice and by detachment.',
    reflection:
      'Do not be discouraged by wandering thoughts—patiently bring the mind back to the sound.',
  },
  {
    id: 'bg_7_14',
    source: 'Bhagavad-gita',
    reference: 'BG 7.14',
    sanskrit:
      'दैवी ह्येषा गुणमयी मम माया दुरत्यया ।\nमामेव ये प्रपद्यन्ते मायामेतां तरन्ति ते ॥',
    transliteration:
      'daivī hy eṣā guṇa-mayī mama māyā duratyayā\nmām eva ye prapadyante māyām etāṁ taranti te',
    translation:
      'This divine energy of Mine, consisting of the three modes of material nature, is difficult to overcome. But those who surrender unto Me can easily cross beyond it.',
    reflection:
      'Let surrender to Krishna carry you past distractions that willpower alone cannot.',
  },
  {
    id: 'bg_9_22',
    source: 'Bhagavad-gita',
    reference: 'BG 9.22',
    sanskrit:
      'अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥',
    transliteration:
      'ananyāś cintayanto māṁ ye janāḥ paryupāsate\nteṣāṁ nityābhiyuktānāṁ yoga-kṣemaṁ vahāmy aham',
    translation:
      'To those who are constantly devoted and worship Me with exclusive love, I carry what they lack and preserve what they already have.',
    reflection:
      'Trust that Krishna personally cares for your spiritual and daily needs.',
  },
  {
    id: 'bg_9_26',
    source: 'Bhagavad-gita',
    reference: 'BG 9.26',
    sanskrit:
      'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति ।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः ॥',
    transliteration:
      'patraṁ puṣpaṁ phalaṁ toyaṁ yo me bhaktyā prayacchati\ntad ahaṁ bhakty-upahṛtam aśnāmi prayatātmanaḥ',
    translation:
      'If one offers Me with love and devotion a leaf, a flower, a fruit, or water, I will accept it.',
    reflection:
      'Even the simplest offering made with genuine love is treasured by the Lord.',
  },
  {
    id: 'bg_9_34',
    source: 'Bhagavad-gita',
    reference: 'BG 9.34',
    sanskrit:
      'मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु ।\nमामेवैष्यसि युक्त्वैवमात्मानं मत्परायणः ॥',
    transliteration:
      'man-manā bhava mad-bhakto mad-yājī māṁ namaskuru\nmām evaiṣyasi yuktvaivam ātmānaṁ mat-parāyaṇaḥ',
    translation:
      'Engage your mind always in thinking of Me, become My devotee, offer obeisances to Me, and worship Me. Being completely absorbed in Me, surely you will come to Me.',
    reflection:
      'Keep one thread of remembrance of Krishna woven through your day.',
  },
  {
    id: 'bg_10_9',
    source: 'Bhagavad-gita',
    reference: 'BG 10.9',
    sanskrit:
      'मच्चित्ता मद्गतप्राणा बोधयन्तः परस्परम् ।\nकथयन्तश्च मां नित्यं तुष्यन्ति च रमन्ति च ॥',
    transliteration:
      'mac-cittā mad-gata-prāṇā bodhayantaḥ parasparam\nkathayantaś ca māṁ nityaṁ tuṣyanti ca ramanti ca',
    translation:
      'The thoughts of My pure devotees dwell in Me, their lives are fully devoted to My service, and they derive great satisfaction and bliss from enlightening one another about Me.',
    reflection:
      'Share an encouraging word with fellow devotees in your Sangha today.',
  },
  {
    id: 'bg_12_13',
    source: 'Bhagavad-gita',
    reference: 'BG 12.13–14',
    sanskrit:
      'अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च ।\nनिर्ममो निरहङ्कारः समदुःखसुखः क्षमी ॥',
    transliteration:
      'adveṣṭā sarva-bhūtānāṁ maitraḥ karuṇa eva ca\nnirmamo nirahaṅkāraḥ sama-duḥkha-sukhaḥ kṣamī',
    translation:
      'One who is not envious but is a kind friend to all living entities, free from false ego, equal in happiness and distress, and forgiving is very dear to Me.',
    reflection:
      'Practice kindness and forgiveness toward everyone you meet today.',
  },
  {
    id: 'bg_18_58',
    source: 'Bhagavad-gita',
    reference: 'BG 18.58',
    sanskrit:
      'मच्चित्तः सर्वदुर्गाणि मत्प्रसादात्तरिष्यसि ।\nअथ चेत्त्वमहङ्कारान्न श्रोष्यसि विनङ्क्ष्यसि ॥',
    transliteration:
      'mac-cittaḥ sarva-durgāṇi mat-prasādāt tariṣyasi\natha cet tvam ahaṅkārān na śroṣyasi vinaṅkṣyasi',
    translation:
      'If you become conscious of Me, you will pass over all the obstacles of conditioned life by My grace.',
    reflection:
      'Let Krishna-consciousness be your quiet strength through every challenge.',
  },
  {
    id: 'bg_18_66',
    source: 'Bhagavad-gita',
    reference: 'BG 18.66',
    sanskrit:
      'सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वां सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥',
    transliteration:
      'sarva-dharmān parityajya mām ekaṁ śaraṇaṁ vraja\nahaṁ tvāṁ sarva-pāpebhyo mokṣayiṣyāmi mā śucaḥ',
    translation:
      'Abandon all varieties of dharma and just surrender unto Me. I shall deliver you from all sinful reactions. Do not fear.',
    reflection:
      'Release worry and rest fearlessly in Krishna’s promise of protection.',
  },

  // --- Original Srimad-Bhagavatam (10 Verses Preserved) ---
  {
    id: 'sb_1_2_6',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.6',
    sanskrit:
      'स वै पुंसां परो धर्मो यतो भक्तिरधोक्षजे ।\nअहैतुक्यप्रतिहता ययात्मा सुप्रसीदति ॥',
    transliteration:
      'sa vai puṁsāṁ paro dharmo yato bhaktir adhokṣaje\nahaituky apratihatā yayātmā suprasīdati',
    translation:
      'The supreme occupation for all humanity is that by which one attains loving devotional service unto the transcendent Lord—unmotivated and uninterrupted, completely satisfying the self.',
    reflection:
      'True fulfillment of the soul blossoms through steady, unmotivated devotion.',
  },
  {
    id: 'sb_1_2_14',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.14',
    sanskrit:
      'तस्मादेकेन मनसा भगवान् सात्वतां पतिः ।\nश्रोतव्यः कीर्तितव्यश्च ध्येयः पूज्यश्च नित्यदा ॥',
    transliteration:
      'tasmād ekena manasā bhagavān sātvatāṁ patiḥ\nśrotavyaḥ kīrtitavyaś ca dhyeyaḥ pūjyaś ca nityadā',
    translation:
      'Therefore, with one-pointed attention, one should constantly hear about, glorify, remember, and worship the Supreme Personality of Godhead, protector of the devotees.',
    reflection:
      'Gather scattered attention into one-pointed hearing of the Mahamantra.',
  },
  {
    id: 'sb_2_1_11',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 2.1.11',
    sanskrit:
      'एतन्निर्विद्यमानानामिच्छतामकुतोभयम् ।\nयोगिनां नृप निर्णीतं हरेर्नामानुकीर्तनम् ॥',
    transliteration:
      'etan nirvidyamānānām icchatām akutobhayam\nyogināṁ nṛpa nirṇītaṁ harer nāmānukīrtanam',
    translation:
      'O King, constant chanting of the Holy Name of the Lord is the fearless and unobstructed way to perfection for all—whether seeking freedom or already spiritually situated.',
    reflection:
      'Take fearless refuge in chanting Hare Krishna, the timeless path of peace.',
  },
  {
    id: 'sb_3_25_25',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 3.25.25',
    sanskrit:
      'सतां प्रसङ्गान्मम वीर्यसंविदो\nभवन्ति हृत्कर्णरसायनाः कथाः ।',
    transliteration:
      'satāṁ prasaṅgān mama vīrya-saṁvido\nbhavanti hṛt-karṇa-rasāyanāḥ kathāḥ',
    translation:
      'In the association of pure devotees, discussions of the Lord’s glories become a soothing nectar to the ear and the heart, quickly awakening faith and devotion.',
    reflection:
      'Nourish your heart by connecting with uplifting spiritual association today.',
  },
  {
    id: 'sb_6_2_14',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.2.14',
    sanskrit:
      'साङ्केत्यं पारिहास्यं वा स्तोभं हेलनमेव वा ।\nवैकुण्ठनामग्रहणमशेषाघहरं विदुः ॥',
    transliteration:
      'sāṅketyaṁ pārihāsyaṁ vā stobhaṁ helanam eva vā\nvaikuṇṭha-nāma-grahaṇam aśeṣāgha-haraṁ viduḥ',
    translation:
      'One who chants the Holy Name of the Lord is immediately freed from the reactions of unlimited sins—even if chanted indirectly, in jest, or as an exclamation.',
    reflection:
      'Never underestimate the purifying potency of even a single uttered Name.',
  },
  {
    id: 'sb_6_3_24',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.3.24',
    sanskrit:
      'एतावानेव लोकेऽस्मिन् पुंसां धर्मः परः स्मृतः ।\nभक्तियोगो भगवति तन्नामग्रहणादिभिः ॥',
    transliteration:
      'etāvān eva loke ’smin puṁsāṁ dharmaḥ paraḥ smṛtaḥ\nbhakti-yogo bhagavati tan-nāma-grahaṇādibhiḥ',
    translation:
      'Devotional service, beginning with the chanting of the Holy Name of the Lord, is the ultimate spiritual principle for every living being in this world.',
    reflection:
      'Honor your chanting today as the heart and anchor of your spiritual life.',
  },
  {
    id: 'sb_7_5_23',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 7.5.23',
    sanskrit:
      'श्रवणं कीर्तनं विष्णोः स्मरणं पादसेवनम् ।\nअर्चनं वन्दनं दास्यं सख्यमात्मनिवेदनम् ॥',
    transliteration:
      'śravaṇaṁ kīrtanaṁ viṣṇoḥ smaraṇaṁ pāda-sevanam\narcanaṁ vandanaṁ dāsyaṁ sakhyam ātma-nivedanam',
    translation:
      'Hearing and chanting about Lord Vishnu, remembering Him, serving His lotus feet, offering worship and prayers, becoming His servant and friend, and surrendering everything unto Him.',
    reflection:
      'Chanting unites hearing, speaking, and remembrance in one sacred practice.',
  },
  {
    id: 'sb_11_2_40',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.2.40',
    sanskrit:
      'एवंव्रतः स्वप्रियनामकीर्त्या\nजातानुरागो द्रुतचित्त उच्चैः ।',
    transliteration:
      'evaṁ-vrataḥ sva-priya-nāma-kīrtyā\njātānurāgo druta-citta uccaiḥ',
    translation:
      'By faithfully chanting the Holy Name of his beloved Lord, a devotee’s heart softens with affection, awakening spontaneous joy beyond all material bounds.',
    reflection:
      'Your daily vow gradually softens and sweetens the heart.',
  },
  {
    id: 'sb_11_5_32',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.5.32',
    sanskrit:
      'कृष्णवर्णं त्विषाकृष्णं साङ्गोपाङ्गास्त्रपार्षदम् ।\nयज्ञैः सङ्कीर्तनप्रायैर्यजन्ति हि सुमेधसः ॥',
    transliteration:
      'kṛṣṇa-varṇaṁ tviṣākṛṣṇaṁ sāṅgopāṅgāstra-pārṣadam\nyajñaiḥ saṅkīrtana-prāyair yajanti hi sumedhasaḥ',
    translation:
      'In this age of Kali, intelligent souls perform congregational chanting to worship the Lord who constantly sings the names of Krishna accompanied by His associates.',
    reflection:
      'In this age, sankirtana and japa are the supreme spiritual offering.',
  },
  {
    id: 'sb_12_13_23',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 12.13.23',
    sanskrit:
      'नामसङ्कीर्तनं यस्य सर्वपापप्रणाशनम् ।\nप्रणामो दुःखशमनस्तं नमामि हरिं परम् ॥',
    transliteration:
      'nāma-saṅkīrtanaṁ yasya sarva-pāpa-praṇāśanam\npraṇāmo duḥkha-śamanas taṁ namāmi hariṁ param',
    translation:
      'I offer my respectful obeisances unto the Supreme Lord, Hari, the congregational chanting of whose Holy Names destroys all sinful reactions, and offering obeisances to whom relieves all distress.',
    reflection:
      'End your sadhana day with gratitude to Lord Hari, remover of all sorrow.',
  },

  // --- Expanded Bhagavad-gita Collection (46 Additional Verses) ---
  {
    id: 'bg_2_14',
    source: 'Bhagavad-gita',
    reference: 'BG 2.14',
    sanskrit:
      'मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत ॥',
    transliteration:
      'mātrā-sparśās tu kaunteya śītoṣṇa-sukha-duḥkha-dāḥ\nāgamāpāyino ’nityās tāṁs titikṣasva bhārata',
    translation:
      'The nonpermanent appearance of happiness and distress, and their disappearance in due course, are like the appearance and disappearance of winter and summer seasons. Learn to tolerate them without being disturbed.',
    reflection:
      'Meet shifting moods and seasons calmly while staying anchored in your rounds.',
  },
  {
    id: 'bg_2_48',
    source: 'Bhagavad-gita',
    reference: 'BG 2.48',
    sanskrit:
      'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥',
    transliteration:
      'yoga-sthaḥ kuru karmāṇi saṅgaṁ tyaktvā dhanañjaya\nsiddhy-asiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate',
    translation:
      'Perform your duty equipoised, O Arjuna, abandoning all attachment to success or failure. Such evenness of mind is called yoga.',
    reflection:
      'Carry quiet equipoise from your meditation cushion into your daily work.',
  },
  {
    id: 'bg_2_50',
    source: 'Bhagavad-gita',
    reference: 'BG 2.50',
    sanskrit:
      'बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते ।\nतस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम् ॥',
    transliteration:
      'buddhi-yukto jahātīha ubhe sukṛta-duṣkṛte\ntasmād yogāya yujyasva yogaḥ karmasu kauśalam',
    translation:
      'A person engaged in devotional service rids himself of both good and bad reactions even in this life. Therefore strive for yoga, which is the art of all work.',
    reflection:
      'Make mindful devotion the art behind everything you do today.',
  },
  {
    id: 'bg_2_62',
    source: 'Bhagavad-gita',
    reference: 'BG 2.62',
    sanskrit:
      'ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते ।\nसङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते ॥',
    transliteration:
      'dhyāyato viṣayān puṁsaḥ saṅgas teṣūpajāyate\nsaṅgāt sañjāyate kāmaḥ kāmāt krodho ’bhijāyate',
    translation:
      'While contemplating the objects of the senses, a person develops attachment for them, and from such attachment lust develops, and from lust anger arises.',
    reflection:
      'Guard what you dwell on today; feed your mind with the Holy Name.',
  },
  {
    id: 'bg_2_66',
    source: 'Bhagavad-gita',
    reference: 'BG 2.66',
    sanskrit:
      'नास्ति बुद्धिरयुक्तस्य न चायुक्तस्य भावना ।\nन चाभावयतः शान्तिरशान्तस्य कुतः सुखम् ॥',
    transliteration:
      'nāsti buddhir ayuktasya na cāyuktasya bhāvanā\nna cābhāvayataḥ śāntir aśāntasya kutaḥ sukham',
    translation:
      'One who is not connected with the Supreme can have neither transcendental intelligence nor a steady mind, without which there is no possibility of peace—and without peace, how can there be happiness?',
    reflection:
      'Lasting peace flows from reconnecting the heart with Krishna.',
  },
  {
    id: 'bg_2_70',
    source: 'Bhagavad-gita',
    reference: 'BG 2.70',
    sanskrit:
      'आपूर्यमाणमचलप्रतिष्ठं समुद्रमापः प्रविशन्ति यद्वत् ।\nतद्वत्कामा यं प्रविशन्ति सर्वे स शान्तिमाप्नोति न कामकामी ॥',
    transliteration:
      'āpūryamāṇam acala-pratiṣṭhaṁ samudram āpaḥ praviśanti yadvat\ntadvat kāmā yaṁ praviśanti sarve sa śāntim āpnoti na kāma-kāmī',
    translation:
      'A person who is not disturbed by the incessant flow of desires—that enter like rivers into the ocean, which is ever being filled but is always still—can alone achieve peace.',
    reflection:
      'Remain ocean-still even when waves of distraction pass through the day.',
  },
  {
    id: 'bg_2_71',
    source: 'Bhagavad-gita',
    reference: 'BG 2.71',
    sanskrit:
      'विहाय कामान्यः सर्वान्पुमांश्चरति निःस्पृहः ।\nनिर्ममो निरहङ्कारः स शान्तिमधिगच्छति ॥',
    transliteration:
      'vihāya kāmān yaḥ sarvān pumāṁś carati niḥspṛhaḥ\nnirmamo nirahaṅkāraḥ sa śāntim adhigacchati',
    translation:
      'A person who has given up all desires for sense gratification, who lives free from desires, who has given up all sense of proprietorship and is devoid of false ego—he alone can attain real peace.',
    reflection:
      'Step lightly today by letting go of ego and unnecessary grasping.',
  },
  {
    id: 'bg_3_19',
    source: 'Bhagavad-gita',
    reference: 'BG 3.19',
    sanskrit:
      'तस्मादसक्तः सततं कार्यं कर्म समाचर ।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः ॥',
    transliteration:
      'tasmād asaktaḥ satataṁ kāryaṁ karma samācara\nasakto hy ācaran karma param āpnoti pūruṣaḥ',
    translation:
      'Therefore, without being attached to the fruits of activities, one should act as a matter of duty, for by working without attachment one attains the Supreme.',
    reflection:
      'Do your very best in today’s duties and leave the outcome to the Lord.',
  },
  {
    id: 'bg_3_30',
    source: 'Bhagavad-gita',
    reference: 'BG 3.30',
    sanskrit:
      'मयि सर्वाणि कर्माणि संन्यस्याध्यात्मचेतसा ।\nनिराशीर्निर्ममो भूत्वा युध्यस्व विगतज्वरः ॥',
    transliteration:
      'mayi sarvāṇi karmāṇi sannyasyādhyātma-cetasā\nnirāśīr nirmamo bhūtvā yudhyasva vigata-jvaraḥ',
    translation:
      'Dedicating all your works unto Me, with full knowledge of Me, without desires for profit, with no claims to proprietorship, and free from lethargy, fight.',
    reflection:
      'Offer your daily responsibilities directly to Krishna without anxiety.',
  },
  {
    id: 'bg_4_7',
    source: 'Bhagavad-gita',
    reference: 'BG 4.7',
    sanskrit:
      'यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥',
    transliteration:
      'yadā yadā hi dharmasya glānir bhavati bhārata\nabhyutthānam adharmasya tadātmānaṁ sṛjāmy aham',
    translation:
      'Whenever and wherever there is a decline in religious practice and a predominant rise of irreligion—at that time I descend Myself.',
    reflection:
      'Trust that divine grace always upholds truth and sincere devotion.',
  },
  {
    id: 'bg_4_9',
    source: 'Bhagavad-gita',
    reference: 'BG 4.9',
    sanskrit:
      'जन्म कर्म च मे दिव्यमेवं यो वेत्ति तत्त्वतः ।\nत्यक्त्वा देहं पुनर्जन्म नैति मामेति सोऽर्जुन ॥',
    transliteration:
      'janma karma ca me divyam evaṁ yo vetti tattvataḥ\ntyaktvā dehaṁ punar janma naiti mām eti so ’rjuna',
    translation:
      'One who knows the transcendental nature of My appearance and activities does not, upon leaving the body, take his birth again in this material world, but attains My eternal abode.',
    reflection:
      'Meditate on Krishna’s divine pastimes to awaken love for His abode.',
  },
  {
    id: 'bg_4_34',
    source: 'Bhagavad-gita',
    reference: 'BG 4.34',
    sanskrit:
      'तद्विद्धि प्रणिपातेन परिप्रश्नेन सेवया ।\nउपदेक्ष्यन्ति ते ज्ञानं ज्ञानिनस्तत्त्वदर्शिनः ॥',
    transliteration:
      'tad viddhi praṇipātena paripraśnena sevayā\nupadekṣyanti te jñānaṁ jñāninas tattva-darśinaḥ',
    translation:
      'Just try to learn the truth by approaching a spiritual master. Inquire from him submissively and render service unto him. The self-realized souls can impart knowledge unto you because they have seen the truth.',
    reflection:
      'Approach spiritual wisdom with humility, sincerity, and a serving heart.',
  },
  {
    id: 'bg_4_38',
    source: 'Bhagavad-gita',
    reference: 'BG 4.38',
    sanskrit:
      'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते ।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति ॥',
    transliteration:
      'na hi jñānena sadṛśaṁ pavitram iha vidyate\ntat svayaṁ yoga-saṁsiddhaḥ kālenātmani vindati',
    translation:
      'In this world, there is nothing so sublime and pure as transcendental knowledge. Such knowledge is the mature fruit of all mysticism, realized within oneself in due course of time.',
    reflection:
      'Steady daily practice quietly matures into luminous inner clarity.',
  },
  {
    id: 'bg_5_18',
    source: 'Bhagavad-gita',
    reference: 'BG 5.18',
    sanskrit:
      'विद्याविनयसम्पन्ने ब्राह्मणे गवि हस्तिनि ।\nशुनि चैव श्वपाके च पण्डिताः समदर्शिनः ॥',
    transliteration:
      'vidyā-vinaya-sampanne brāhmaṇe gavi hastini\nśuni caiva śva-pāke ca paṇḍitāḥ sama-darśinaḥ',
    translation:
      'The humble sages, by virtue of true knowledge, see with equal vision a learned and gentle brahmana, a cow, an elephant, a dog, and a dog-eater.',
    reflection:
      'Honor the sacred spark of life within every being you encounter today.',
  },
  {
    id: 'bg_5_29',
    source: 'Bhagavad-gita',
    reference: 'BG 5.29',
    sanskrit:
      'भोक्तारं यज्ञतपसां सर्वलोकमहेश्वरम् ।\nसुहृदं सर्वभूतानां ज्ञात्वा मां शान्तिमृच्छति ॥',
    transliteration:
      'bhoktāraṁ yajña-tapasāṁ sarva-loka-maheśvaram\nsuhṛdaṁ sarva-bhūtānāṁ jñātvā māṁ śāntim ṛcchati',
    translation:
      'Knowing Me to be the ultimate beneficiary of all sacrifices and austerities, the Supreme Lord of all planets, and the well-wisher of all living entities, one attains peace from the pangs of material miseries.',
    reflection:
      'Rest in the assurance that Krishna is your eternal well-wisher and friend.',
  },
  {
    id: 'bg_6_6',
    source: 'Bhagavad-gita',
    reference: 'BG 6.6',
    sanskrit:
      'बन्धुरात्मात्मनस्तस्य येनात्मैवात्मना जितः ।\nअनात्मनस्तु शत्रुत्वे वर्तेतात्मैव शत्रुवत् ॥',
    transliteration:
      'bandhur ātmātmanas tasya yenātmaivātmanā jitaḥ\nanātmanas tu śatrutve vartetātmaiva śatru-vat',
    translation:
      'For him who has conquered the mind, the mind is the best of friends; but for one who has failed to do so, his mind will remain the greatest enemy.',
    reflection:
      'A few attentive rounds each morning turn the mind into a faithful friend.',
  },
  {
    id: 'bg_6_17',
    source: 'Bhagavad-gita',
    reference: 'BG 6.17',
    sanskrit:
      'युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु ।\nयुक्तस्वप्नावबोधस्य योगो भवति दुःखहा ॥',
    transliteration:
      'yuktāhāra-vihārasya yukta-ceṣṭasya karmasu\nyukta-svapnāvabodhasya yogo bhavati duḥkha-hā',
    translation:
      'He who is regulated in his habits of eating, sleeping, recreation, and work can mitigate all material pains by practicing the yoga system.',
    reflection:
      'Gentle balance in rest, food, and routine deepens the sweetness of japa.',
  },
  {
    id: 'bg_6_19',
    source: 'Bhagavad-gita',
    reference: 'BG 6.19',
    sanskrit:
      'यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता ।\nयोगिनो यतचित्तस्य युञ्जतो योगमात्मनः ॥',
    transliteration:
      'yathā dīpo nivāta-stho neṅgate sopamā smṛtā\nyogino yata-cittasya yuñjato yogam ātmanaḥ',
    translation:
      'As a lamp in a windless place does not waver, so the transcendentalist, whose mind is controlled, remains always steady in his meditation on the transcendent self.',
    reflection:
      'Hold your focus steady like an unwavering flame during chanting.',
  },
  {
    id: 'bg_6_26',
    source: 'Bhagavad-gita',
    reference: 'BG 6.26',
    sanskrit:
      'यतो यतो निश्चलति मनश्चञ्चलमस्थिरम् ।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत् ॥',
    transliteration:
      'yato yato niścalati manaś cañcalam asthiram\ntatas tato niyamyaitad ātmany eva vaśaṁ nayet',
    translation:
      'From wherever the mind wanders due to its flickering and unsteady nature, one must certainly withdraw it and bring it back under the control of the self.',
    reflection:
      'Each time your attention drifts, kindly guide it back to the syllable.',
  },
  {
    id: 'bg_6_30',
    source: 'Bhagavad-gita',
    reference: 'BG 6.30',
    sanskrit:
      'यो मां पश्यति सर्वत्र सर्वं च मयि पश्यति ।\nतस्याहं न प्रणश्यामि स च मे न प्रणश्यति ॥',
    transliteration:
      'yo māṁ paśyati sarvatra sarvaṁ ca mayi paśyati\ntasyāhaṁ na praṇaśyāmi sa ca me na praṇaśyati',
    translation:
      'For one who sees Me everywhere and sees everything in Me, I am never lost, nor is he ever lost to Me.',
    reflection:
      'Look for Krishna’s quiet presence in every person and moment today.',
  },
  {
    id: 'bg_6_47',
    source: 'Bhagavad-gita',
    reference: 'BG 6.47',
    sanskrit:
      'योगिनामपि सर्वेषां मद्गतेनान्तरात्मना ।\nश्रद्धावान्भजते यो मां स मे युक्ततमो मतः ॥',
    transliteration:
      'yoginām api sarveṣāṁ mad-gatenāntar-ātmanā\nśraddhāvān bhajate yo māṁ sa me yuktatamo mataḥ',
    translation:
      'And of all yogis, the one with great faith who always abides in Me, thinks of Me within himself, and renders transcendental loving service to Me—he is the most intimately united with Me in yoga.',
    reflection:
      'Loving faith unites the soul with Krishna faster than any austerity.',
  },
  {
    id: 'bg_7_3',
    source: 'Bhagavad-gita',
    reference: 'BG 7.3',
    sanskrit:
      'मनुष्याणां सहस्रेषु कश्चिद्यतति सिद्धये ।\nयततामपि सिद्धानां कश्चिन्मां वेत्ति तत्त्वतः ॥',
    transliteration:
      'manuṣyāṇāṁ sahasreṣu kaścid yatati siddhaye\nyatatām api siddhānāṁ kaścin māṁ vetti tattvataḥ',
    translation:
      'Out of many thousands among men, one may endeavor for perfection, and of those who have achieved perfection, hardly one knows Me in truth.',
    reflection:
      'Cherish the rare gift of longing to know and love the Supreme Lord.',
  },
  {
    id: 'bg_7_7',
    source: 'Bhagavad-gita',
    reference: 'BG 7.7',
    sanskrit:
      'मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय ।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव ॥',
    transliteration:
      'mattaḥ parataraṁ nānyat kiñcid asti dhanañjaya\nmayi sarvam idaṁ protaṁ sūtre maṇi-gaṇā iva',
    translation:
      'O conqueror of wealth, there is no truth superior to Me. Everything rests upon Me, as pearls are strung on a thread.',
    reflection:
      'Let Krishna be the hidden golden thread holding your whole day together.',
  },
  {
    id: 'bg_7_19',
    source: 'Bhagavad-gita',
    reference: 'BG 7.19',
    sanskrit:
      'बहूनां जन्मनामन्ते ज्ञानवान्मां प्रपद्यते ।\nवासुदेवः सर्वमिति स महात्मा सुदुर्लभः ॥',
    transliteration:
      'bahūnāṁ janmanām ante jñānavān māṁ prapadyate\nvāsudevaḥ sarvam iti sa mahātmā su-durlabhaḥ',
    translation:
      'After many births and deaths, he who is actually in knowledge surrenders unto Me, knowing Me to be the cause of all causes and all that is. Such a great soul is very rare.',
    reflection:
      'See everything as belonging to Vasudeva and offer gratitude freely.',
  },
  {
    id: 'bg_8_5',
    source: 'Bhagavad-gita',
    reference: 'BG 8.5',
    sanskrit:
      'अन्तकाले च मामेव स्मरन्मुक्त्वा कलेवरम् ।\nयः प्रयाति स मद्भावं याति नास्त्यत्र संशयः ॥',
    transliteration:
      'anta-kāle ca mām eva smaran muktvā kalevaram\nyaḥ prayāti sa mad-bhāvaṁ yāti nāsty atra saṁśayaḥ',
    translation:
      'And whoever, at the end of his life, quits his body remembering Me alone at once attains My nature. Of this there is no doubt.',
    reflection:
      'Every daily round trains the heart to remember Krishna effortlessly.',
  },
  {
    id: 'bg_8_6',
    source: 'Bhagavad-gita',
    reference: 'BG 8.6',
    sanskrit:
      'यं यं वापि स्मरन्भावं त्यजत्यन्ते कलेवरम् ।\nतं तमेवैति कौन्तेय सदा तद्भावभावितः ॥',
    transliteration:
      'yaṁ yaṁ vāpi smaran bhāvaṁ tyajaty ante kalevaram\ntaṁ tam evaiti kaunteya sadā tad-bhāva-bhāvitaḥ',
    translation:
      'Whatever state of being one remembers when he quits his body, O son of Kunti, that state he will attain without fail.',
    reflection:
      'What you cultivate in quiet moments shapes the direction of your soul.',
  },
  {
    id: 'bg_8_7',
    source: 'Bhagavad-gita',
    reference: 'BG 8.7',
    sanskrit:
      'तस्मात्सर्वेषु कालेषु मामनुस्मर युध्य च ।\nमय्यर्पितमनोबुद्धिर्मामेवैष्यस्यसंशयः ॥',
    transliteration:
      'tasmāt sarveṣu kāleṣu mām anusmara yudhya ca\nmayy arpita-mano-buddhir mām evaiṣyasy asaṁśayaḥ',
    translation:
      'Therefore, Arjuna, you should always think of Me in the form of Krishna and at the same time carry out your prescribed duty. With your activities dedicated to Me and your mind fixed on Me, you will attain Me without doubt.',
    reflection:
      'Keep Krishna in mind while stepping boldly into your daily duties.',
  },
  {
    id: 'bg_8_14',
    source: 'Bhagavad-gita',
    reference: 'BG 8.14',
    sanskrit:
      'अनन्यचेताः सततं यो मां स्मरति नित्यशः ।\nतस्याहं सुलभः पार्थ नित्ययुक्तस्य योगिनः ॥',
    transliteration:
      'ananya-cetāḥ satataṁ yo māṁ smarati nityaśaḥ\ntasyāhaṁ sulabhaḥ pārtha nitya-yuktasya yoginaḥ',
    translation:
      'For one who always remembers Me without deviation, I am easy to obtain, O son of Pritha, because of his constant engagement in devotional service.',
    reflection:
      'Consistency—even in small daily vows—makes Krishna easily approachable.',
  },
  {
    id: 'bg_9_2',
    source: 'Bhagavad-gita',
    reference: 'BG 9.2',
    sanskrit:
      'राजविद्या राजगुह्यं पवित्रमिदमुत्तमम् ।\nप्रत्यक्षावगमं धर्म्यं सुसुखं कर्तुमव्ययम् ॥',
    transliteration:
      'rāja-vidyā rāja-guhyaṁ pavitram idam uttamam\npratyakṣāvagamaṁ dharmyaṁ su-sukhaṁ kartum avyayam',
    translation:
      'This knowledge is the king of education, the most secret of all secrets. It is the purest knowledge, directly perceived by realization, everlasting, and very joyfully performed.',
    reflection:
      'Taste the natural joy hidden inside simple, heartfelt chanting.',
  },
  {
    id: 'bg_9_14',
    source: 'Bhagavad-gita',
    reference: 'BG 9.14',
    sanskrit:
      'सततं कीर्तयन्तो मां यतन्तश्च दृढव्रताः ।\nनमस्यन्तश्च मां भक्त्या नित्ययुक्ता उपासते ॥',
    transliteration:
      'satataṁ kīrtayanto māṁ yatantaś ca dṛḍha-vratāḥ\nnamasyantaś ca māṁ bhaktyā nitya-yuktā upāsate',
    translation:
      'Always chanting My glories, endeavoring with great determination, bowing down before Me, these great souls perpetually worship Me with devotion.',
    reflection:
      'Stand beside the great souls by keeping your daily vow with steady resolve.',
  },
  {
    id: 'bg_9_27',
    source: 'Bhagavad-gita',
    reference: 'BG 9.27',
    sanskrit:
      'यत्करोषि यदश्नासि यज्जुहोषि ददासि यत् ।\nयत्तपस्यसि कौन्तेय तत्कुरुष्व मदर्पणम् ॥',
    transliteration:
      'yat karoṣi yad aśnāsi yaj juhoṣi dadāsi yat\nyat tapasyasi kaunteya tat kuruṣva mad-arpaṇam',
    translation:
      'Whatever you do, whatever you eat, whatever you offer or give away, and whatever austerities you perform—do that, O son of Kunti, as an offering to Me.',
    reflection:
      'Transform ordinary meals, work, and kindness into sacred offerings.',
  },
  {
    id: 'bg_9_29',
    source: 'Bhagavad-gita',
    reference: 'BG 9.29',
    sanskrit:
      'समोऽहं सर्वभूतेषु न मे द्वेष्योऽस्ति न प्रियः ।\nये भजन्ति तु मां भक्त्या मयि ते तेषु चाप्यहम् ॥',
    transliteration:
      'samo ’haṁ sarva-bhūteṣu na me dveṣyo ’sti na priyaḥ\nye bhajanti tu māṁ bhaktyā mayi te teṣu cāpy aham',
    translation:
      'I envy no one, nor am I partial to anyone. I am equal to all. But whoever renders service unto Me in devotion is a friend, is in Me, and I am also a friend to him.',
    reflection:
      'Know that Krishna cherishes your sincere affection as a true friend.',
  },
  {
    id: 'bg_9_30',
    source: 'Bhagavad-gita',
    reference: 'BG 9.30',
    sanskrit:
      'अपि चेत्सुदुराचारो भजते मामनन्यभाक् ।\nसाधुरेव स मन्तव्यः सम्यग्व्यवसितो हि सः ॥',
    transliteration:
      'api cet su-durācāro bhajate mām ananya-bhāk\nsādhur eva sa mantavyaḥ samyag vyavasito hi saḥ',
    translation:
      'Even if one commits the most abominable action, if he is engaged in devotional service he is to be considered saintly because he is properly situated in his determination.',
    reflection:
      'Never let past mistakes keep you from returning to your beads today.',
  },
  {
    id: 'bg_10_8',
    source: 'Bhagavad-gita',
    reference: 'BG 10.8',
    sanskrit:
      'अहं सर्वस्य प्रभवो मत्तः सर्वं प्रवर्तते ।\nइति मत्वा भजन्ते मां बुधा भावसमन्विताः ॥',
    transliteration:
      'ahaṁ sarvasya prabhavo mattaḥ sarvaṁ pravartate\niti matvā bhajante māṁ budhā bhāva-samanvitāḥ',
    translation:
      'I am the source of all spiritual and material worlds. Everything emanates from Me. The wise who perfectly know this engage in My devotional service and worship Me with all their hearts.',
    reflection:
      'Trace every blessing today back to its loving source in Sri Krishna.',
  },
  {
    id: 'bg_10_10',
    source: 'Bhagavad-gita',
    reference: 'BG 10.10',
    sanskrit:
      'तेषां सततयुक्तानां भजतां प्रीतिपूर्वकम् ।\nददामि बुद्धियोगं तं येन मामुपयान्ति ते ॥',
    transliteration:
      'teṣāṁ satata-yuktānāṁ bhajatāṁ prīti-pūrvakam\ndadāmi buddhi-yogaṁ taṁ yena mām upayānti te',
    translation:
      'To those who are constantly devoted to serving Me with love, I give the understanding by which they can come to Me.',
    reflection:
      'Serve with love, and Krishna Himself will illuminate your next step.',
  },
  {
    id: 'bg_10_11',
    source: 'Bhagavad-gita',
    reference: 'BG 10.11',
    sanskrit:
      'तेषामेवानुकम्पार्थमहमज्ञानजं तमः ।\nनाशयाम्यात्मभावस्थो ज्ञानदीपेन भास्वता ॥',
    transliteration:
      'teṣām evānukampārtham aham ajñāna-jaṁ tamaḥ\nnāśayāmy ātma-bhāva-stho jñāna-dīpena bhāsvatā',
    translation:
      'To show them special mercy, I, dwelling in their hearts, destroy with the shining lamp of knowledge the darkness born of ignorance.',
    reflection:
      'Invite Krishna’s inner lamp of clarity to brighten any confusion today.',
  },
  {
    id: 'bg_11_54',
    source: 'Bhagavad-gita',
    reference: 'BG 11.54',
    sanskrit:
      'भक्त्या त्वनन्यया शक्य अहमेवंविधोऽर्जुन ।\nज्ञातुं द्रष्टुं च तत्त्वेन प्रवेष्टुं च परन्तप ॥',
    transliteration:
      'bhaktyā tv ananyayā śakya aham evaṁ-vidho ’rjuna\njñātuṁ draṣṭuṁ ca tattvena praveṣṭuṁ ca parantapa',
    translation:
      'My dear Arjuna, only by undivided devotional service can I be understood as I am, standing before you, and can thus be seen directly. Only in this way can you enter into the mysteries of My understanding.',
    reflection:
      'Unalloyed devotion opens doors that intellect alone can never unlock.',
  },
  {
    id: 'bg_11_55',
    source: 'Bhagavad-gita',
    reference: 'BG 11.55',
    sanskrit:
      'मत्कर्मकृन्मत्परमो मद्भक्तः सङ्गवर्जितः ।\nनिर्वैरः सर्वभूतेषु यः स मामेति पाण्डव ॥',
    transliteration:
      'mat-karma-kṛn mat-paramo mad-bhaktaḥ saṅga-varjitaḥ\nnirvairaḥ sarva-bhūteṣu yaḥ sa mām eti pāṇḍava',
    translation:
      'My dear Arjuna, he who engages in My pure devotional service, free from contaminations of fruitive activities and mental speculation, who works for Me, makes Me the supreme goal, and is friendly to every living being—he certainly comes to Me.',
    reflection:
      'Walk through the day without enmity in your heart toward anyone.',
  },
  {
    id: 'bg_12_6',
    source: 'Bhagavad-gita',
    reference: 'BG 12.6–7',
    sanskrit:
      'ये तु सर्वाणि कर्माणि मयि संन्यस्य मत्पराः ।\nतेषामहं समुद्धर्ता मृत्युसंसारसागरात् ॥',
    transliteration:
      'ye tu sarvāṇi karmāṇi mayi sannyasya mat-parāḥ\nteṣām ahaṁ samuddhartā mṛtyu-saṁsāra-sāgarāt',
    translation:
      'For those who worship Me, giving up all their activities unto Me and being devoted to Me without deviation, I am the swift deliverer from the ocean of birth and death.',
    reflection:
      'Place your burdens in Krishna’s hands and move forward light-heartedly.',
  },
  {
    id: 'bg_12_8',
    source: 'Bhagavad-gita',
    reference: 'BG 12.8',
    sanskrit:
      'मय्येव मन आधत्स्व मयि बुद्धिं निवेशय ।\nनिवसिष्यसि मय्येव अत ऊर्ध्वं न संशयः ॥',
    transliteration:
      'mayy eva mana ādhatsva mayi buddhiṁ niveśaya\nnivasiṣyasi mayy eva ata ūrdhvaṁ na saṁśayaḥ',
    translation:
      'Just fix your mind upon Me, the Supreme Personality of Godhead, and engage all your intelligence in Me. Thus you will live in Me always, without a doubt.',
    reflection:
      'Let both heart and thought find their true home in Krishna.',
  },
  {
    id: 'bg_12_20',
    source: 'Bhagavad-gita',
    reference: 'BG 12.20',
    sanskrit:
      'ये तु धर्म्यामृतमिदं यथोक्तं पर्युपासते ।\nश्रद्दधाना मत्परमा भक्तास्तेऽतीव मे प्रियाः ॥',
    transliteration:
      'ye tu dharmyāmṛtam idaṁ yathoktaṁ paryupāsate\nśraddadhānā mat-paramā bhaktās te ’tīva me priyāḥ',
    translation:
      'Those who follow this imperishable path of devotional service and who completely engage themselves with faith, making Me the supreme goal, are very, very dear to Me.',
    reflection:
      'Every step on the path of bhakti makes you deeply dear to the Lord.',
  },
  {
    id: 'bg_14_26',
    source: 'Bhagavad-gita',
    reference: 'BG 14.26',
    sanskrit:
      'मां च योऽव्यभिचारेण भक्तियोगेन सेवते ।\nस गुणान्समतीत्यैतान्ब्रह्मभूयाय कल्पते ॥',
    transliteration:
      'māṁ ca yo ’vyabhicāreṇa bhakti-yogena sevate\nsa guṇān samatītyaitān brahma-bhūyāya kalpate',
    translation:
      'One who engages in full devotional service, unfailing in all circumstances, at once transcends the modes of material nature and thus comes to the level of Brahman.',
    reflection:
      'Steady bhakti gently lifts you above agitation and dullness alike.',
  },
  {
    id: 'bg_15_15',
    source: 'Bhagavad-gita',
    reference: 'BG 15.15',
    sanskrit:
      'सर्वस्य चाहं हृदि सन्निविष्टो\nमत्तः स्मृतिर्ज्ञानमपोहनं च ।',
    transliteration:
      'sarvasya cāhaṁ hṛdi sanniviṣṭo\nmattaḥ smṛtir jñānam apohanaṁ ca',
    translation:
      'I am seated in everyone’s heart, and from Me come remembrance, knowledge, and forgetfulness.',
    reflection:
      'Pray to Krishna within your heart for remembrance of His Name.',
  },
  {
    id: 'bg_18_54',
    source: 'Bhagavad-gita',
    reference: 'BG 18.54',
    sanskrit:
      'ब्रह्मभूतः प्रसन्नात्मा न शोचति न काङ्क्षति ।\nसमः सर्वेषु भूतेषु मद्भक्तिं लभते पराम् ॥',
    transliteration:
      'brahma-bhūtaḥ prasannātmā na śocati na kāṅkṣati\nsamaḥ sarveṣu bhūteṣu mad-bhaktiṁ labhate parām',
    translation:
      'One who is thus transcendentally situated at once realizes the Supreme Brahman and becomes fully joyful. He never laments or desires to have anything; he is equally disposed toward every living entity and attains pure devotional service unto Me.',
    reflection:
      'True joy neither laments the past nor anxiously craves tomorrow.',
  },
  {
    id: 'bg_18_55',
    source: 'Bhagavad-gita',
    reference: 'BG 18.55',
    sanskrit:
      'भक्त्या मामभिजानाति यावान्यश्चास्मि तत्त्वतः ।\nततो मां तत्त्वतो ज्ञात्वा विशते तदनन्तरम् ॥',
    transliteration:
      'bhaktyā mām abhijānāti yāvān yaś cāsmi tattvataḥ\ntato māṁ tattvato jñātvā viśate tad-anantaram',
    translation:
      'One can understand Me as I am, as the Supreme Personality of Godhead, only by devotional service. And when one is in full consciousness of Me by such devotion, he can enter into the kingdom of God.',
    reflection:
      'Devotion is both the path and the destination of spiritual life.',
  },
  {
    id: 'bg_18_65',
    source: 'Bhagavad-gita',
    reference: 'BG 18.65',
    sanskrit:
      'मन्मना भव मद्भक्तो मद्याजी मां नमस्कुरु ।\nमामेवैष्यसि सत्यं ते प्रतिजाने प्रियोऽसि मे ॥',
    transliteration:
      'man-manā bhava mad-bhakto mad-yājī māṁ namaskuru\nmām evaiṣyasi satyaṁ te pratijāne priyo ’si me',
    translation:
      'Always think of Me, become My devotee, worship Me, and offer your homage unto Me. Thus you will come to Me without fail. I promise you this because you are My very dear friend.',
    reflection:
      'Hold Krishna’s personal promise close: you are deeply loved by Him.',
  },

  // --- Expanded Srimad-Bhagavatam Collection (32 Additional Verses) ---
  {
    id: 'sb_1_1_1',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.1.1',
    sanskrit:
      'ॐ नमो भगवते वासुदेवाय ।\nजन्माद्यस्य यतोऽन्वयादितरतश्चार्थेष्वभिज्ञः स्वराट् ॥',
    transliteration:
      'oṁ namo bhagavate vāsudevāya\njanmādy asya yato ’nvayād itarataś cārtheṣv abhijñaḥ svarāṭ',
    translation:
      'O my Lord, Sri Krishna, son of Vasudeva, O all-pervading Personality of Godhead, I offer my respectful obeisances unto You. I meditate upon Lord Sri Krishna because He is the Absolute Truth and the primeval cause of all creation.',
    reflection:
      'Begin with reverence for Vasudeva, the conscious source of all existence.',
  },
  {
    id: 'sb_1_1_2',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.1.2',
    sanskrit:
      'धर्मः प्रोज्झितकैतवोऽत्र परमो निर्मत्सराणां सतां\nवेद्यं वास्तवमत्र वस्तु शिवदं तापत्रयोन्मूलनम् ।',
    transliteration:
      'dharmaḥ projjhita-kaitavo ’tra paramo nirmatsarāṇāṁ satāṁ\nvedyaṁ vāstavam atra vastu śiva-daṁ tāpa-trayonmūlanam',
    translation:
      'Completely rejecting all religiosity which is materially motivated, this Bhagavata Purana propounds the highest truth, understandable by those devotees who are fully pure in heart.',
    reflection:
      'Cultivate a heart free of envy and full of sincere spiritual aspiration.',
  },
  {
    id: 'sb_1_2_7',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.7',
    sanskrit:
      'वासुदेवे भगवति भक्तियोगः प्रयोजितः ।\nजनयत्याशु वैराग्यं ज्ञानं च यदहैतुकम् ॥',
    transliteration:
      'vāsudeve bhagavati bhakti-yogaḥ prayojitaḥ\njanayaty āśu vairāgyaṁ jñānaṁ ca yad ahaitukam',
    translation:
      'By rendering devotional service unto the Personality of Godhead, Sri Krishna, one immediately acquires causeless knowledge and detachment from the world.',
    reflection:
      'Focus on loving Krishna, and clarity and detachment follow naturally.',
  },
  {
    id: 'sb_1_2_17',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.17',
    sanskrit:
      'श‍ृण्वतां स्वकथाः कृष्णः पुण्यश्रवणकीर्तनः ।\nहृद्यन्तःस्थो ह्यभद्राणि विधुनोति सुहृत्सताम् ॥',
    transliteration:
      'śṛṇvatāṁ sva-kathāḥ kṛṣṇaḥ puṇya-śravaṇa-kīrtanaḥ\nhṛdy antaḥ-stho hy abhadrāṇi vidhunoti suhṛt satām',
    translation:
      'Sri Krishna, the Personality of Godhead, who is the Paramatma in everyone’s heart and the benefactor of the truthful devotee, cleanses desire for material enjoyment from the heart of the devotee who has developed the urge to hear His messages.',
    reflection:
      'Make time to hear Krishna’s glories so He can cleanse your heart from within.',
  },
  {
    id: 'sb_1_2_18',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.18',
    sanskrit:
      'नष्टप्रायेष्वभद्रेषु नित्यं भागवतसेवया ।\nभगवत्युत्तमश्लोके भक्तिर्भवति नैष्ठिकी ॥',
    transliteration:
      'naṣṭa-prāyeṣv abhadreṣu nityaṁ bhāgavata-sevayā\nbhagavaty uttama-śloke bhaktir bhavati naiṣṭhikī',
    translation:
      'By regular attendance in classes on the Bhagavatam and by rendering of service to the pure devotee, all that is troublesome to the heart is almost completely destroyed, and loving service unto the Personality of Godhead is established as an irrevocable fact.',
    reflection:
      'Daily scripture and service steadily establish unshakable devotion.',
  },
  {
    id: 'sb_1_2_21',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.2.21',
    sanskrit:
      'भिद्यते हृदयग्रन्थिश्छिद्यन्ते सर्वसंशयाः ।\nक्षीयन्ते चास्य कर्माणि दृष्ट एवात्मनीश्वरे ॥',
    transliteration:
      'bhidyate hṛdaya-granthiś chidyante sarva-saṁśayāḥ\nkṣīyante cāsya karmāṇi dṛṣṭa evātmanīśvare',
    translation:
      'Thus the knot in the heart is pierced, and all misgivings are cut to pieces. The chain of fruitive actions is terminated when one sees the self as master.',
    reflection:
      'Sincere remembrance gradually unties the deepest knots of doubt and fear.',
  },
  {
    id: 'sb_1_5_11',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.5.11',
    sanskrit:
      'तद्वाग्विसर्गो जनताघविप्लवो\nयस्मिन्प्रतिश्लोकमबद्धवत्यपि ।\nनामान्यनन्तस्य यशोऽङ्कितानि यत्',
    transliteration:
      'tad-vāg-visargo janatāgha-viplavo\nyasmin prati-ślokam abaddhavaty api\nnāmāny anantasya yaśo ’ṅkitāni yat',
    translation:
      'That literature which is full of descriptions of the transcendental glories of the name, fame, forms, and pastimes of the unlimited Supreme Lord is a different creation, full of transcendental words directed toward bringing about a revolution in the impious lives of this world’s misdirected civilization.',
    reflection:
      'Speak and share words today that carry the Holy Name and uplift others.',
  },
  {
    id: 'sb_1_5_22',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 1.5.22',
    sanskrit:
      'इदं हि पुंसस्तपसः श्रुतस्य वा\nस्विष्टस्य सूक्तस्य च बुद्धिदत्तयोः ।\nअविच्युतोऽर्थः कविभिर्निरूपितो\nयदुत्तमश्लोकगुणानुवर्णनम् ॥',
    transliteration:
      'idaṁ hi puṁsas tapasaḥ śrutasya vā\nsviṣṭasya sūktasya ca buddhi-dattayoḥ\navicyuto ’rthaḥ kavibhir nirūpito\nyad uttamaśloka-guṇānuvarṇanam',
    translation:
      'Learned circles have positively concluded that the infallible purpose of the advancement of knowledge—namely austerities, study of the Vedas, sacrifice, chanting of hymns, and charity—culminates in the transcendental descriptions of the Lord.',
    reflection:
      'Let every talent and effort you offer culminate in glorifying the Lord.',
  },
  {
    id: 'sb_2_2_36',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 2.2.36',
    sanskrit:
      'तस्मात्सर्वात्मना राजन्हरेः सर्वत्र सर्वदा ।\nश्रोतव्यः कीर्तितव्यश्च स्मर्तव्यो भगवान्नृणाम् ॥',
    transliteration:
      'tasmāt sarvātmanā rājan hareḥ sarvatra sarvadā\nśrotavyaḥ kīrtitavyaś ca smartavyo bhagavān nṛṇām',
    translation:
      'O King, it is therefore essential that every human being hear about, glorify, and remember the Supreme Lord, Hari, always and everywhere.',
    reflection:
      'Carry hearing, chanting, and remembrance with you wherever you go.',
  },
  {
    id: 'sb_2_3_10',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 2.3.10',
    sanskrit:
      'अकामः सर्वकामो वा मोक्षकाम उदारधीः ।\nतीव्रेण भक्तियोगेन यजेत पुरुषं परम् ॥',
    transliteration:
      'akāmaḥ sarva-kāmo vā mokṣa-kāma udāra-dhīḥ\ntīvreṇa bhakti-yogena yajeta puruṣaṁ param',
    translation:
      'A person who has broader intelligence, whether he be full of all material desire, without any material desire, or desiring liberation, must by all means worship the Supreme Whole, the Personality of Godhead.',
    reflection:
      'Whatever your heart longs for right now, bring it honestly to Krishna in bhakti.',
  },
  {
    id: 'sb_2_4_15',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 2.4.15',
    sanskrit:
      'यत्कीर्तनं यत्स्मरणं यदीक्षणं\nयद्वन्दनं यच्छ्रवणं यदर्हणम् ।\nलोकस्य सद्यो विधुनोति कल्मषम्',
    transliteration:
      'yat-kīrtanaṁ yat-smaraṇaṁ yad-īkṣaṇaṁ\nyad-vandanaṁ yac-chravaṇaṁ yad-arhaṇam\nlokasya sadyo vidhunoti kalmaṣam',
    translation:
      'Let me offer my respectful obeisances unto the all-auspicious Lord Sri Krishna, about whom glorification, remembrances, audience, prayers, hearing, and worship can at once cleanse the effects of all sins of the performer.',
    reflection:
      'Even a single moment of remembrance or bowing before Krishna purifies the heart.',
  },
  {
    id: 'sb_3_25_21',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 3.25.21',
    sanskrit:
      'तितिक्षवः कारुणिकाः सुहृदः सर्वदेहिनाम् ।\nअजातशत्रवः शान्ताः साधवः साधुभूषणाः ॥',
    transliteration:
      'titikṣavaḥ kāruṇikāḥ suhṛdaḥ sarva-dehinām\najāta-śatravaḥ śāntāḥ sādhavaḥ sādhu-bhūṣaṇāḥ',
    translation:
      'The symptoms of a sadhu are that he is tolerant, merciful, and friendly to all living entities. He has no enemies, he is peaceful, he abides by the scriptures, and all his characteristics are sublime.',
    reflection:
      'Adorn your day with tolerance, compassion, and a friendly spirit.',
  },
  {
    id: 'sb_3_25_33',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 3.25.33',
    sanskrit:
      'जरयत्याशु या कोशं निगीर्णमनलो यथा ॥',
    transliteration:
      'bhaktir bhagavato bhūtānāṁ jarayaty āśu yā kośaṁ nigīrṇam analo yathā',
    translation:
      'Bhakti, devotional service, dissolves the subtle body of the living entity without separate endeavor, just as fire in the stomach digests all that we eat.',
    reflection:
      'Trust the gentle power of bhakti to refine and transform your inner habits.',
  },
  {
    id: 'sb_4_22_39',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 4.22.39',
    sanskrit:
      'यत्पादपङ्कजपलाशविलासभक्त्या\nकर्माशयग्रथितमुद्ग्रथयन्ति सन्तः ।',
    transliteration:
      'yat-pāda-paṅkaja-palāśa-vilāsa-bhaktyā\nkarmāśaya-grathitam udgrathayanti santaḥ',
    translation:
      'Simply by devotional service to the lotus feet of the Lord, saintly persons effortlessly cut the hard knot of fruitive desires within the heart.',
    reflection:
      'Take shelter at the Lord’s lotus feet rather than fighting desires in isolation.',
  },
  {
    id: 'sb_4_29_49',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 4.29.49',
    sanskrit:
      'सा वाग्यया तस्य गुणान्गृणीते\nकरौ च तत्कर्मकरौ मनश्च ।\nस्मरेद्वसन्तं स्थिरजङ्गमेषु',
    transliteration:
      'sā vāg yayā tasya guṇān gṛṇīte\nkarau ca tat-karma-karau manaś ca\nsmared vasantaṁ sthira-jaṅgameṣu',
    translation:
      'Real speech is that which glorifies the qualities of the Lord, real hands are those that work for Him, and a real mind is one that remembers Him dwelling within all moving and nonmoving beings.',
    reflection:
      'Engage your voice, hands, and mind in service to Krishna today.',
  },
  {
    id: 'sb_5_5_1',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 5.5.1',
    sanskrit:
      'नायं देहो देहभाजां नृलोके\nकष्टान्कामानर्हते विड्भुजां ये ।\nतपो दिव्यं पुत्रका येन सत्त्वं\nशुद्ध्येद्यस्माद्ब्रह्मसौख्यं त्वनन्तम् ॥',
    transliteration:
      'nāyaṁ deho deha-bhājāṁ nṛ-loke\nkaṣṭān kāmān arhate viḍ-bhujāṁ ye\ntapo divyaṁ putrakā yena sattvaṁ\nśuddhyed yasmād brahma-saukhyaṁ tv anantam',
    translation:
      'This human form of life is not meant for working hard solely for temporary sense pleasures; rather, it is meant for purifying our existence so we may taste unlimited spiritual happiness.',
    reflection:
      'Value your human birth today by investing time in what truly endures.',
  },
  {
    id: 'sb_5_18_12',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 5.18.12',
    sanskrit:
      'यस्यास्ति भक्तिर्भगवत्यकिञ्चना\nसर्वैर्गुणैस्तत्र समासते सुराः ।',
    transliteration:
      'yasyāsti bhaktir bhagavaty akiñcanā\nsarvair guṇais tatra samāsate surāḥ',
    translation:
      'In one who has unflinching devotional faith in Krishna, all the good qualities of the demigods and great saints consistently manifest.',
    reflection:
      'Nurture pure devotion, and noble virtues will naturally blossom within you.',
  },
  {
    id: 'sb_6_1_15',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.1.15',
    sanskrit:
      'केचित्केवलया भक्त्या वासुदेवपरायणाः ।\nअघं धुन्वन्ति कार्त्स्न्येन नीहारमिव भास्करः ॥',
    transliteration:
      'kecit kevalayā bhaktyā vāsudeva-parāyaṇāḥ\naghaṁ dhunvanti kārtsnyena nīhāram iva bhāskaraḥ',
    translation:
      'Those who have taken exclusive shelter of Vasudeva completely dispel all sinful darkness through pure devotional service, just as the rising sun scatters morning fog.',
    reflection:
      'Let the warmth of the Holy Name dissolve heaviness like morning mist.',
  },
  {
    id: 'sb_6_2_46',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.2.46',
    sanskrit:
      'नातः परं कर्मनिबन्धकृन्तनं\nमुमुक्षतां तीर्थपदानुकीर्तनात् ।',
    transliteration:
      'nātaḥ paraṁ karma-nibandha-kṛntanaṁ\nmumukṣatāṁ tīrtha-padānukīrtanāt',
    translation:
      'For those who desire freedom from material bondage, there is no better means of cutting the knots of karma than constantly chanting the glories of the Lord.',
    reflection:
      'Turn steadily to kirtana and japa as your highest spiritual safeguard.',
  },
  {
    id: 'sb_6_3_19',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.3.19',
    sanskrit:
      'धर्मं तु साक्षाद्भगवत्प्रणीतं\nन वै विदुर्ऋषयो नापि देवाः ।',
    transliteration:
      'dharmaṁ tu sākṣād bhagavat-praṇītaṁ\nna vai vidur ṛṣayo nāpi devāḥ',
    translation:
      'Real religious principles are enacted directly by the Supreme Personality of Godhead, and are understood through the path of pure devotion.',
    reflection:
      'Align your daily choices with the timeless path taught by the Lord.',
  },
  {
    id: 'sb_6_11_25',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 6.11.25',
    sanskrit:
      'अहं हरे तव पादैकमूल-\nदासानुदासो भवितास्मि भूयः ।\nमनः स्मरेतासुपतेर्गुणांस्ते',
    transliteration:
      'ahaṁ hare tava pādaika-mūla-\ndāsānudāso bhavitāsmi bhūyaḥ\nmanaḥ smaretāsu-pater guṇāṁs te',
    translation:
      'O my Lord, O Supreme Personality of Godhead, will I again be able to be a servant of Your eternal servants who find shelter only at Your lotus feet? Let my mind always remember Your transcendental qualities.',
    reflection:
      'Pray to serve those who love and remember the Lord.',
  },
  {
    id: 'sb_7_6_1',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 7.6.1',
    sanskrit:
      'कौमार आचरेत्प्राज्ञो धर्मान्भागवतानिह ।\nदुर्लभं मानुषं जन्म तदप्यध्रुवमर्थदम् ॥',
    transliteration:
      'kaumāra ācaret prājño dharmān bhāgavatān iha\ndurlabhaṁ mānuṣaṁ janma tad apy adhruvam arthadam',
    translation:
      'One who is sufficiently intelligent should use the human form of body from the very beginning of life to practice the activities of devotional service, giving up all other engagements.',
    reflection:
      'Do not postpone devotion to “someday”—cherish today’s opportunity.',
  },
  {
    id: 'sb_7_9_10',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 7.9.10',
    sanskrit:
      'विप्राद्द्विषड्गुणयुतादरविन्दनाभ-\nपादारविन्दविमुखाच्छ्वपचं वरिष्ठम् ।\nमन्ये तदर्पितमनोवचनेहितार्थ-',
    transliteration:
      'viprād dvi-ṣaḍ-guṇa-yutād aravinda-nābha-\npādāravinda-vimukhāc chva-pacaṁ variṣṭham\nmanye tad-arpita-mano-vacanehitārtha-',
    translation:
      'A sincere devotee who has dedicated his mind, words, activities, wealth, and life to the Supreme Lord is far more exalted than a proud scholar devoid of devotion.',
    reflection:
      'Sincere surrender of heart outweighs outward status in the Lord’s eyes.',
  },
  {
    id: 'sb_8_3_20',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 8.3.20',
    sanskrit:
      'एकान्तिनो यस्य न कञ्चनार्थं\nवाञ्छन्ति ये वै भगवत्प्रपन्नाः ।\nअत्यद्भुतं तच्चरितं सुमङ्गलं\nगायन्त आनन्दसमुद्रमग्नाः ॥',
    transliteration:
      'ekāntino yasya na kañcanārthaṁ\nvāñchanti ye vai bhagavat-prapannāḥ\naty-adbhutaṁ tac-caritaṁ su-maṅgalaṁ\ngāyanta ānanda-samudra-magnāḥ',
    translation:
      'Unalloyed devotees, who have no desire other than to serve the Lord, worship Him in full surrender and always remain merged in an ocean of bliss while singing His auspicious glories.',
    reflection:
      'Taste selfless joy by chanting solely to please Sri Krishna.',
  },
  {
    id: 'sb_9_4_18',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 9.4.18',
    sanskrit:
      'स वै मनः कृष्णपदारविन्दयो-\nर्वचांसि वैकुण्ठगुणानुवर्णने ।\nकरौ हरेर्मन्दिरमार्जनादिषु',
    transliteration:
      'sa vai manaḥ kṛṣṇa-padāravindayor\nvacāṁsi vaikuṇṭha-guṇānuvarṇane\nkarau harer mandira-mārjanādiṣu',
    translation:
      'King Ambarisha always engaged his mind in meditating upon the lotus feet of Krishna, his words in describing the glories of the Lord, and his hands in cleansing the temple of the Lord.',
    reflection:
      'Offer one practical act of clean, humble service alongside your japa today.',
  },
  {
    id: 'sb_10_14_8',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 10.14.8',
    sanskrit:
      'तत्तेऽनुकम्पां सुसमीक्षमाणो\nभुञ्जान एवात्मकृतं विपाकम् ।\nहृद्वाग्वपुर्भिर्विदधन्नमस्ते',
    transliteration:
      'tat te ’nukampāṁ su-samīkṣamāṇo\nbhuñjāna evātma-kṛtaṁ vipākam\nhṛd-vāg-vapurbhir vidadhan namas te',
    translation:
      'My dear Lord, one who earnestly waits for Your causeless mercy to be bestowed upon him, all the while patiently suffering the reactions of his past misdeeds and offering You respectful obeisances with his heart, words, and body, is surely eligible for liberation.',
    reflection:
      'See every trial as touched by Krishna’s quiet mercy and keep bowing in trust.',
  },
  {
    id: 'sb_10_14_29',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 10.14.29',
    sanskrit:
      'अथापि ते देव पदाम्बुजद्वय-\nप्रसादलेशानुगृहीत एव हि ।\nजानाति तत्त्वं भगवन्महिम्नो',
    transliteration:
      'athāpi te deva padāmbuja-dvaya-\nprasāda-leśānugṛhīta eva hi\njānāti tattvaṁ bhagavan-mahimno',
    translation:
      'My Lord, if one is favored by even a slight trace of the mercy of Your lotus feet, he can understand the greatness of Your personality. Others cannot comprehend You, even after speculating for millions of years.',
    reflection:
      'Pray gently for just one drop of mercy at the Lord’s lotus feet.',
  },
  {
    id: 'sb_10_31_9',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 10.31.9',
    sanskrit:
      'तव कथामृतं तप्तजीवनं\nकविभिरीडितं कल्मषापहम् ।\nश्रवणमङ्गलं श्रीमदाततं\nभुवि गृणन्ति ते भूरिदा जनाः ॥',
    transliteration:
      'tava kathāmṛtaṁ tapta-jīvanaṁ\nkavibhir īḍitaṁ kalmaṣāpaham\nśravaṇa-maṅgalaṁ śrīmad ātataṁ\nbhuvi gṛṇanti te bhūri-dā janāḥ',
    translation:
      'The nectar of Your words and the descriptions of Your activities are the life and soul of those suffering in this material world. They are soothing to the ear, destroy all sin, and those who spread them are the most munificent souls.',
    reflection:
      'Drink deeply from Krishna-katha today when your heart feels weary.',
  },
  {
    id: 'sb_11_2_37',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.2.37',
    sanskrit:
      'भयं द्वितीयाभिनिवेशतः स्या-\nदीशादपेतस्य विपर्ययोऽस्मृतिः ।',
    transliteration:
      'bhayaṁ dvitīyābhiniveśataḥ syād\nīśād apetasya viparyayo ’smṛtiḥ',
    translation:
      'Fear arises when a living entity turns away from the Supreme Lord and becomes absorbed in temporary duality, forgetting his eternal relationship with Him.',
    reflection:
      'Whenever fear creeps in, return quickly to remembering Krishna.',
  },
  {
    id: 'sb_11_2_42',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.2.42',
    sanskrit:
      'भक्तिः परेशानुभवो विरक्ति-\nरन्यत्र चैष त्रिक एककालः ।',
    transliteration:
      'bhaktiḥ pareśānubhavo viraktir\nanyatra caiṣa trika eka-kālaḥ',
    translation:
      'Devotion, direct experience of the Supreme Lord, and detachment from other things—these three appear simultaneously for one who has taken shelter of the Supreme Personality of Godhead.',
    reflection:
      'Notice how genuine chanting brings closeness to God and inner freedom together.',
  },
  {
    id: 'sb_11_14_21',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.14.21',
    sanskrit:
      'भक्त्याहमेकया ग्राह्यः श्रद्धयात्मा प्रियः सताम् ।\nभक्तिः पुनाति मन्निष्ठा श्वपाकानपि सम्भवात् ॥',
    transliteration:
      'bhaktyāham ekayā grāhyaḥ śraddhayātmā priyaḥ satām\nbhaktiḥ punāti man-niṣṭhā śva-pākān api sambhavāt',
    translation:
      'Only by undivided devotion and faith can I, the dear Soul of the saintly, be attained. Unflinching devotion unto Me purifies everyone completely.',
    reflection:
      'Faithful devotion, not external qualifications, captures Krishna’s heart.',
  },
  {
    id: 'sb_11_20_31',
    source: 'Srimad-Bhagavatam',
    reference: 'SB 11.20.31',
    sanskrit:
      'तस्मान्मद्भक्तियुक्तस्य योगिनो वै मदात्मनः ।\nन ज्ञानं न च वैराग्यं प्रायः श्रेयो भवेदिह ॥',
    transliteration:
      'tasmān mad-bhakti-yuktasya yogino vai mad-ātmanaḥ\nna jñānaṁ na ca vairāgyaṁ prāyaḥ śreyo bhaved iha',
    translation:
      'Therefore, for a devotee engaged in My loving service, with mind fixed on Me, the cultivation of dry knowledge or renunciation is generally not the means of achieving the highest perfection—bhakti itself fulfills all.',
    reflection:
      'Keep bhakti simple and joyful; everything auspicious resides inside it.',
  },
];

export const SHLOKA_BY_ID: Record<string, ShlokaEntry> = DAILY_SHLOKAS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, ShlokaEntry>
);

const SHLOKA_EPOCH_UTC = Date.UTC(2026, 11, 20); // Dec 20, 2026
const MS_PER_DAY = 86_400_000;

/**
 * Sequentially maps a YYYY-MM-DD Sadhana date key (3:00 AM – 3:00 AM)
 * via UTC day-offset modulo so devotees receive a unique shloka every day
 * with zero repeats across all 108 consecutive days.
 */
export function getDailyShloka(sadhanaDateKey: string): ShlokaEntry {
  const [yearStr, monthStr, dayStr] = sadhanaDateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day)
  ) {
    return DAILY_SHLOKAS[0];
  }

  const targetUtc = Date.UTC(year, month - 1, day);
  const dayOffset = Math.floor((targetUtc - SHLOKA_EPOCH_UTC) / MS_PER_DAY);
  const count = DAILY_SHLOKAS.length;
  const index = ((dayOffset % count) + count) % count;
  return DAILY_SHLOKAS[index];
}

export function formatShlokaForClipboard(shloka: ShlokaEntry): string {
  return [
    `${shloka.source} (${shloka.reference})`,
    '',
    shloka.sanskrit,
    '',
    shloka.transliteration,
    '',
    `"${shloka.translation}"`,
    '',
    `Reflection: ${shloka.reflection}`,
  ].join('\n');
}

export function formatShlokaForSangha(shloka: ShlokaEntry): string {
  const prefix = `${shloka.reference}: `;
  const maxTranslation = 140 - prefix.length - 2; // room for surrounding quotes
  const cleanTranslation = shloka.translation.trim();
  const snippet =
    cleanTranslation.length > maxTranslation
      ? `${cleanTranslation.slice(0, maxTranslation - 1).trimEnd()}…`
      : cleanTranslation;
  return `${prefix}"${snippet}"`;
}
