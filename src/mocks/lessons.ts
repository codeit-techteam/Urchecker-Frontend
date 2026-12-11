import type { BuildingStage, Lesson } from '@/types';
import {
  SOIL_TEST_CAPTION,
  SOIL_TEST_SLIDES,
  SOIL_TEST_TAKEAWAYS,
} from '@/data/soil-test-slides';

export const LESSONS_BY_STAGE: Record<BuildingStage, Lesson[]> = {
  plot: [
    {
      id: 'plot-ep01',
      episodeNumber: 1,
      title: 'SOIL TEST',
      description: 'Check what holds your building.',
      duration: '0:20',
      durationSeconds: 20,
      captions: SOIL_TEST_CAPTION,
      pictureSlides: SOIL_TEST_SLIDES,
      takeaways: [...SOIL_TEST_TAKEAWAYS],
      stage: 'plot',
      checkQuestion: 'SO TELL ME, HAVE YOU GOT A SOIL TEST DONE FOR YOUR PLOT?',
    },
    {
      id: 'plot-ep02',
      episodeNumber: 2,
      title: "WHAT'S UNDER YOUR PLOT",
      description: 'Spot hidden pipes or voids.',
      duration: '0:25',
      durationSeconds: 25,
      captions: 'Old pipes, wells and soft spots hide under plots. Find them early.',
      pictureSlides: [
        {
          id: 'u1',
          title: 'HIDDEN RISKS',
          body: 'Underground drains, old wells and filled pits can settle unevenly under your building.',
        },
        {
          id: 'u2',
          title: 'HOW TO CHECK',
          body: 'Ask for a ground scan or local survey before excavation starts.',
        },
      ],
      takeaways: [
        'Look for old wells and filled ground',
        'Check nearby drain lines',
        'Survey before you dig deep',
      ],
      stage: 'plot',
      checkQuestion: 'HAVE YOU CHECKED WHAT IS UNDER YOUR PLOT?',
    },
    {
      id: 'plot-ep03',
      episodeNumber: 3,
      title: 'IS YOUR DESIGN SAFE?',
      description: 'Verify beams and columns early.',
      duration: '0:30',
      durationSeconds: 30,
      captions: 'A quick structural review catches missing beams and weak columns early.',
      pictureSlides: [
        {
          id: 'd1',
          title: 'DESIGN CHECK',
          body: 'Beams, columns and foundation sizes must match your soil report and building load.',
        },
      ],
      takeaways: [
        'Match design to soil report',
        'Confirm column grid early',
        'Get a second opinion before casting',
      ],
      stage: 'plot',
      checkQuestion: 'HAS AN ENGINEER REVIEWED YOUR STRUCTURAL DESIGN?',
    },
    {
      id: 'plot-ep04',
      episodeNumber: 4,
      title: 'PLOT LEVELS AND BOUNDARIES',
      description: 'Confirm slope and exact corners.',
      duration: '0:20',
      durationSeconds: 20,
      captions: 'Correct levels and boundaries avoid drainage issues and neighbour disputes.',
      pictureSlides: [
        {
          id: 'p1',
          title: 'LEVELS & CORNERS',
          body: 'Mark exact plot corners and note slope so rainwater drains away from the building.',
        },
      ],
      takeaways: [
        'Confirm legal boundaries',
        'Note natural slope',
        'Plan drainage before foundations',
      ],
      stage: 'plot',
      checkQuestion: 'HAVE YOU CONFIRMED YOUR PLOT LEVELS AND BOUNDARIES?',
    },
  ],
  planning: [
    {
      id: 'plan-ep01',
      episodeNumber: 1,
      title: 'APPROVALS CHECKLIST',
      description: 'Know which permissions you need.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'a1',
          title: 'APPROVALS',
          body: 'Building plan sanction, structural drawings and utility clearances come before construction.',
        },
      ],
      takeaways: ['List required approvals', 'Keep drawings stamped', 'Track timelines'],
      stage: 'planning',
      checkQuestion: 'DO YOU HAVE YOUR KEY APPROVALS IN PLACE?',
    },
    {
      id: 'plan-ep02',
      episodeNumber: 2,
      title: 'STRUCTURAL DRAWINGS',
      description: 'Read what your engineer has signed.',
      duration: '0:30',
      durationSeconds: 30,
      pictureSlides: [
        {
          id: 'sd1',
          title: 'DRAWINGS',
          body: 'Check column sizes, beam depths and foundation notes against your soil report.',
        },
      ],
      takeaways: ['Match drawings to soil', 'Ask about load paths', 'Keep a signed copy'],
      stage: 'planning',
      checkQuestion: 'HAVE YOU REVIEWED YOUR STRUCTURAL DRAWINGS?',
    },
    {
      id: 'plan-ep03',
      episodeNumber: 3,
      title: 'MATERIAL SPECS',
      description: 'Set quality before work starts.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'm1',
          title: 'SPECS',
          body: 'Write down concrete grade, steel brand and waterproofing details in the contract.',
        },
      ],
      takeaways: ['Lock concrete grade', 'Specify steel', 'Include waterproofing'],
      stage: 'planning',
      checkQuestion: 'ARE YOUR MATERIAL SPECS WRITTEN DOWN?',
    },
  ],
  construction: [
    {
      id: 'con-ep01',
      episodeNumber: 1,
      title: 'FOUNDATION POUR',
      description: 'Watch the first pour carefully.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'f1',
          title: 'FOUNDATION',
          body: 'Check shuttering, steel cover and concrete quality before and during the pour.',
        },
      ],
      takeaways: ['Check cover blocks', 'Watch for honeycombing', 'Cure concrete properly'],
      stage: 'construction',
      checkQuestion: 'WAS YOUR FOUNDATION CHECKED DURING THE POUR?',
    },
    {
      id: 'con-ep02',
      episodeNumber: 2,
      title: 'COLUMN & BEAM CHECK',
      description: 'Catch alignment issues early.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'c1',
          title: 'FRAME',
          body: 'Plumb columns and beam levels decide how true your walls will sit later.',
        },
      ],
      takeaways: ['Check plumb', 'Verify beam levels', 'Photograph each stage'],
      stage: 'construction',
      checkQuestion: 'HAVE COLUMNS AND BEAMS BEEN CHECKED ON SITE?',
    },
    {
      id: 'con-ep03',
      episodeNumber: 3,
      title: 'WATERPROOFING',
      description: 'Stop seepage before finishing.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'w1',
          title: 'WATERPROOFING',
          body: 'Bathrooms, terraces and basements need tested waterproofing before tiles go on.',
        },
      ],
      takeaways: ['Test before tiling', 'Check junctions', 'Keep warranty papers'],
      stage: 'construction',
      checkQuestion: 'HAS WATERPROOFING BEEN TESTED?',
    },
  ],
  buying: [
    {
      id: 'buy-ep01',
      episodeNumber: 1,
      title: 'DOCUMENT CHECK',
      description: 'Confirm title and approvals.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'doc1',
          title: 'DOCUMENTS',
          body: 'Title deed, sanctioned plan and occupancy certificate protect your purchase.',
        },
      ],
      takeaways: ['Verify title', 'Check OC/CC', 'Review society dues'],
      stage: 'buying',
      checkQuestion: 'HAVE YOU VERIFIED THE KEY PROPERTY DOCUMENTS?',
    },
    {
      id: 'buy-ep02',
      episodeNumber: 2,
      title: 'SNAG LIST',
      description: 'Spot defects before handover.',
      duration: '0:30',
      durationSeconds: 30,
      pictureSlides: [
        {
          id: 'sn1',
          title: 'SNAGGING',
          body: 'Walk every room for cracks, damp, doors, electrical points and water pressure.',
        },
      ],
      takeaways: ['Make a written snag list', 'Photo every defect', 'Fix before final payment'],
      stage: 'buying',
      checkQuestion: 'HAVE YOU DONE A FULL SNAG INSPECTION?',
    },
    {
      id: 'buy-ep03',
      episodeNumber: 3,
      title: 'STRUCTURE SCAN',
      description: 'Ask if the frame is sound.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'st1',
          title: 'STRUCTURE',
          body: 'Look for unusual cracks, tilting and water damage that may signal structural issues.',
        },
      ],
      takeaways: ['Note crack patterns', 'Check for damp', 'Get an engineer walkthrough'],
      stage: 'buying',
      checkQuestion: 'HAS AN ENGINEER REVIEWED THE STRUCTURE?',
    },
  ],
  built: [
    {
      id: 'built-ep01',
      episodeNumber: 1,
      title: 'CRACK WATCH',
      description: 'Know which cracks matter.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'cr1',
          title: 'CRACKS',
          body: 'Hairline plaster cracks differ from diagonal structural cracks. Measure and monitor.',
        },
      ],
      takeaways: ['Measure crack width', 'Watch growth', 'Call an expert if widening'],
      stage: 'built',
      checkQuestion: 'ARE YOU MONITORING CRACKS IN YOUR BUILDING?',
    },
    {
      id: 'built-ep02',
      episodeNumber: 2,
      title: 'DAMP & SEEPAGE',
      description: 'Find the source, not just the stain.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'dm1',
          title: 'DAMP',
          body: 'Trace water from roof, pipes or ground. Painting alone rarely solves seepage.',
        },
      ],
      takeaways: ['Find the source', 'Fix plumbing leaks', 'Re-check after monsoon'],
      stage: 'built',
      checkQuestion: 'HAVE YOU TRACED THE SOURCE OF ANY DAMP?',
    },
    {
      id: 'built-ep03',
      episodeNumber: 3,
      title: 'SAFETY REFRESH',
      description: 'Keep electrical and fire basics safe.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'sf1',
          title: 'SAFETY',
          body: 'Check MCBs, earthing, fire extinguishers and exit paths once a year.',
        },
      ],
      takeaways: ['Test MCBs', 'Check earthing', 'Keep extinguishers ready'],
      stage: 'built',
      checkQuestion: 'HAVE YOU DONE A BASIC SAFETY CHECK THIS YEAR?',
    },
  ],
};

export function getLessonsForStage(stage: BuildingStage): Lesson[] {
  return LESSONS_BY_STAGE[stage] ?? LESSONS_BY_STAGE.plot;
}

export function getLessonById(id: string): Lesson | undefined {
  return Object.values(LESSONS_BY_STAGE)
    .flat()
    .find((lesson) => lesson.id === id);
}

export function getHomeHeadline(stage: BuildingStage): string {
  const map: Record<BuildingStage, string> = {
    plot: 'BEFORE YOU BUILD: YOUR 4 CHECKS.',
    planning: 'PLANNING STAGE: YOUR 3 CHECKS.',
    construction: 'UNDER CONSTRUCTION: YOUR 3 CHECKS.',
    buying: 'BUYING A HOME: YOUR 3 CHECKS.',
    built: 'ALREADY BUILT: YOUR 3 CHECKS.',
  };
  return map[stage];
}
