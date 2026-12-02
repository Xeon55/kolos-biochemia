export const BONUS_URL = 'https://www.youtube.com/watch?v=7fTHD07Q9Pw';

export const BLOCKS = [
  {
    id: 0,
    type: 'test',
    label: 'БЛОК 1 / 4 • ТЕСТИ',
    phaseLabel: 'ТЕСТОВІ ПИТАННЯ',
    holdMs: 2800,
    luckGain: 1200,
    questions: [
      {
        topic: 'Tkanka tłuszczowa',
        topicClass: 'topic-fat',
        title: 'Lipoliza w adipocytach (ATGL, HSL, MGL) i regulacja przez PKA'
      },
      {
        topic: 'Tkanka tłuszczowa',
        topicClass: 'topic-fat',
        title: 'Adipokiny: leptyna, adiponektyna i rezystyna w homeostazie'
      },
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Glukoneogeneza wątrobowa: enzymy kluczowe i cykl Corich'
      },
      {
        topic: 'Insulinooporność',
        topicClass: 'topic-ir',
        title: 'Szlak sygnałowy insuliny: IRS-1, PI3K, Akt i translokacja GLUT4'
      }
    ],
    threats: [
      {
        atProgress: 0.14,
        topic: 'Miażdżyca',
        title: 'Blaszka miażdżycowa i oxLDL'
      },
      {
        atProgress: 0.62,
        topic: 'Serce',
        title: 'Metabolizm kardiomiocytów'
      }
    ]
  },
  {
    id: 1,
    type: 'test',
    label: 'БЛОК 2 / 4 • ТЕСТИ',
    phaseLabel: 'ТЕСТОВІ ПИТАННЯ',
    holdMs: 2800,
    luckGain: 1400,
    questions: [
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Synteza i wydzielanie VLDL oraz apolipoproteina B-100'
      },
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Ketogeneza w mitochondriach hepatocytów (HMG-CoA)'
      },
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Glikacja białek, HbA1c i produkty końcowe AGEs'
      },
      {
        topic: 'Tkanka tłuszczowa',
        topicClass: 'topic-fat',
        title: 'Brunatna tkanka tłuszczowa (BAT) i białko rozprzęgające UCP1'
      }
    ],
    threats: [
      {
        atProgress: 0.14,
        topic: 'Miażdżyca',
        title: 'Komórki piankowate i makrofagi'
      },
      {
        atProgress: 0.62,
        topic: 'Serce',
        title: 'Markery zawału (troponiny I/T)'
      }
    ]
  },
  {
    id: 2,
    type: 'test',
    label: 'БЛОК 3 / 4 • ТЕСТИ',
    phaseLabel: 'ТЕСТОВІ ПИТАННЯ',
    holdMs: 2800,
    luckGain: 1500,
    questions: [
      {
        topic: 'Insulinooporność',
        topicClass: 'topic-ir',
        title: 'Lipoksyczność: diacyloglicerol (DAG) i ceramidy a PKC'
      },
      {
        topic: 'Insulinooporność',
        topicClass: 'topic-ir',
        title: 'Przewlekły stan zapalny: TNF-α, IL-6 i fosforylacja seryny IRS'
      },
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Szlak poliolowy (reduktaza aldozowa) i stres osmotyczny'
      },
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Cykl mocznikowy i detoksykacja amoniaku w hepatocytach'
      }
    ],
    threats: [
      {
        atProgress: 0.14,
        topic: 'Serce',
        title: 'Stres oksydacyjny w mięśniu sercowym'
      },
      {
        atProgress: 0.62,
        topic: 'Miażdżyca',
        title: 'Dysfunkcja śródbłonka i spadek NO'
      }
    ]
  },
  {
    id: 3,
    type: 'test',
    label: 'БЛОК 4 / 4 • ТЕСТИ',
    phaseLabel: 'ТЕСТОВІ ПИТАННЯ',
    holdMs: 2800,
    luckGain: 1600,
    questions: [
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Kwasica ketonowa (DKA) vs stan hiperglikemiczno-hiperosmolalny'
      },
      {
        topic: 'Tkanka tłuszczowa',
        topicClass: 'topic-fat',
        title: 'Lipogeneza de novo (ACC, FAS) i transport cytrynianowy'
      },
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Dysfunkcja komórek β trzustki i inkretyny (GLP-1, GIP)'
      },
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Metabolizm glikogenu: syntaza glikogenowa i fosforylaza'
      }
    ],
    threats: [
      {
        atProgress: 0.14,
        topic: 'Miażdżyca',
        title: 'Pęknięcie blaszki i zakrzepica'
      },
      {
        atProgress: 0.62,
        topic: 'Serce',
        title: 'Przerost lewej komory i CK-MB'
      }
    ]
  },
  {
    id: 4,
    type: 'open',
    label: 'БЛОК 1 / 3 • ВІДКРИТІ',
    phaseLabel: 'ВІДКРИТІ ПИТАННЯ',
    holdMs: 2200,
    luckGain: 1300,
    questions: [
      {
        topic: 'Tkanka tłuszczowa',
        topicClass: 'topic-fat',
        title: 'Porównaj rolę tkanki tłuszczowej trzewnej i podskórnej w rozwoju zaburzeń metabolicznych'
      },
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Wyjaśnij mechanizm stłuszczenia wątroby (MASLD) przy nadmiarze WKT i insulinooporności'
      }
    ],
    threats: [
      {
        atProgress: 0.32,
        topic: 'Miażdżyca',
        title: 'Kalcyfikacja naczyń wieńcowych'
      }
    ]
  },
  {
    id: 5,
    type: 'open',
    label: 'БЛОК 2 / 3 • ВІДКРИТІ',
    phaseLabel: 'ВІДКРИТІ ПИТАННЯ',
    holdMs: 2200,
    luckGain: 1400,
    questions: [
      {
        topic: 'Insulinooporność',
        topicClass: 'topic-ir',
        title: 'Opisz molekularne przyczyny selektywnej insulinooporności w wątrobie i mięśniach szkieletowych'
      },
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Przedstaw biochemiczne mechanizmy powikłań mikronaczyniowych w cukrzycy (AGEs, PKC, poliolowy)'
      }
    ],
    threats: [
      {
        atProgress: 0.32,
        topic: 'Serce',
        title: 'Niewydolność serca i przebudowa ECM'
      }
    ]
  },
  {
    id: 6,
    type: 'open',
    label: 'БЛОК 3 / 3 • ВІДКРИТІ',
    phaseLabel: 'ВІДКРИТІ ПИТАННЯ',
    holdMs: 2200,
    luckGain: 1499,
    questions: [
      {
        topic: 'Wątroba',
        topicClass: 'topic-liver',
        title: 'Omów hormonalną regulację metabolizmu wątrobowego w stanie sytości i głodu (insulina vs glukagon)'
      },
      {
        topic: 'Cukrzyca',
        topicClass: 'topic-diabetes',
        title: 'Wyjaśnij patogenezę cukrzycowej kwasicy ketonowej oraz równowagę kwasowo-zasadową'
      }
    ],
    threats: [
      {
        atProgress: 0.32,
        topic: 'Miażdżyca',
        title: 'Niestabilna blaszka i MMP-9'
      }
    ]
  }
];
