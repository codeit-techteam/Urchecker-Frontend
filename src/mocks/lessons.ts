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
      title: 'Soil test',
      description: 'Check what holds your building.',
      tag: 'Geotechnical Investigation',
      duration: '0:20',
      durationSeconds: 20,
      captions: SOIL_TEST_CAPTION,
      pictureSlides: SOIL_TEST_SLIDES,
      takeaways: [...SOIL_TEST_TAKEAWAYS],
      stage: 'plot',
      checkQuestion: 'So tell me, have you got a soil test done for your plot?',
    },
    {
      id: 'plot-ep02',
      episodeNumber: 2,
      title: "What's under your plot",
      description: 'Spot hidden pipes or voids.',
      tag: 'Geotechnical Investigation',
      duration: '0:25',
      durationSeconds: 25,
      captions: 'Old pipes, wells and soft spots hide under plots. Find them early.',
      pictureSlides: [
        {
          id: 'u1',
          title: 'Hidden risks',
          body: 'Underground drains, old wells and filled pits can settle unevenly under your building.',
        },
        {
          id: 'u2',
          title: 'How to check',
          body: 'Ask for a ground scan or local survey before excavation starts.',
        },
      ],
      takeaways: [
        'Look for old wells and filled ground',
        'Check nearby drain lines',
        'Survey before you dig deep',
      ],
      stage: 'plot',
      checkQuestion: 'Have you checked what is under your plot?',
    },
    {
      id: 'plot-ep03',
      episodeNumber: 3,
      title: 'Is your design safe?',
      description: 'Verify beams and columns early.',
      tag: 'Structural design',
      duration: '0:30',
      durationSeconds: 30,
      captions: 'A quick structural review catches missing beams and weak columns early.',
      pictureSlides: [
        {
          id: 'd1',
          title: 'Design check',
          body: 'Beams, columns and foundation sizes must match your soil report and building load.',
        },
      ],
      takeaways: [
        'Match design to soil report',
        'Confirm column grid early',
        'Get a second opinion before casting',
      ],
      stage: 'plot',
      checkQuestion: 'Has an engineer reviewed your structural design?',
    },
    {
      id: 'plot-ep04',
      episodeNumber: 4,
      title: 'Plot levels and boundaries',
      description: 'Confirm slope and exact corners.',
      tag: 'Site Survey',
      duration: '0:20',
      durationSeconds: 20,
      captions: 'Correct levels and boundaries avoid drainage issues and neighbour disputes.',
      pictureSlides: [
        {
          id: 'p1',
          title: 'Levels & corners',
          body: 'Mark exact plot corners and note slope so rainwater drains away from the building.',
        },
      ],
      takeaways: [
        'Confirm legal boundaries',
        'Note natural slope',
        'Plan drainage before foundations',
      ],
      stage: 'plot',
      checkQuestion: 'Have you confirmed your plot levels and boundaries?',
    },
  ],
  planning: [
    {
      id: 'plan-ep01',
      episodeNumber: 1,
      title: 'Approvals checklist',
      description: 'Know which permissions you need.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'a1',
          title: 'Approvals',
          body: 'Building plan sanction, structural drawings and utility clearances come before construction.',
        },
      ],
      takeaways: ['List required approvals', 'Keep drawings stamped', 'Track timelines'],
      stage: 'planning',
      checkQuestion: 'Do you have your key approvals in place?',
    },
    {
      id: 'plan-ep02',
      episodeNumber: 2,
      title: 'Structural drawings',
      description: 'Read what your engineer has signed.',
      duration: '0:30',
      durationSeconds: 30,
      pictureSlides: [
        {
          id: 'sd1',
          title: 'Drawings',
          body: 'Check column sizes, beam depths and foundation notes against your soil report.',
        },
      ],
      takeaways: ['Match drawings to soil', 'Ask about load paths', 'Keep a signed copy'],
      stage: 'planning',
      checkQuestion: 'Have you reviewed your structural drawings?',
    },
    {
      id: 'plan-ep03',
      episodeNumber: 3,
      title: 'Material specs',
      description: 'Set quality before work starts.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'm1',
          title: 'Specs',
          body: 'Write down concrete grade, steel brand and waterproofing details in the contract.',
        },
      ],
      takeaways: ['Lock concrete grade', 'Specify steel', 'Include waterproofing'],
      stage: 'planning',
      checkQuestion: 'Are your material specs written down?',
    },
  ],
  construction: [
    {
      id: 'con-ep01',
      episodeNumber: 1,
      title: 'Foundation pour',
      description: 'Watch the first pour carefully.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'f1',
          title: 'Foundation',
          body: 'Check shuttering, steel cover and concrete quality before and during the pour.',
        },
      ],
      takeaways: ['Check cover blocks', 'Watch for honeycombing', 'Cure concrete properly'],
      stage: 'construction',
      checkQuestion: 'Was your foundation checked during the pour?',
    },
    {
      id: 'con-ep02',
      episodeNumber: 2,
      title: 'Column & beam check',
      description: 'Catch alignment issues early.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'c1',
          title: 'Frame',
          body: 'Plumb columns and beam levels decide how true your walls will sit later.',
        },
      ],
      takeaways: ['Check plumb', 'Verify beam levels', 'Photograph each stage'],
      stage: 'construction',
      checkQuestion: 'Have columns and beams been checked on site?',
    },
    {
      id: 'con-ep03',
      episodeNumber: 3,
      title: 'Waterproofing',
      description: 'Stop seepage before finishing.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'w1',
          title: 'Waterproofing',
          body: 'Bathrooms, terraces and basements need tested waterproofing before tiles go on.',
        },
      ],
      takeaways: ['Test before tiling', 'Check junctions', 'Keep warranty papers'],
      stage: 'construction',
      checkQuestion: 'Has waterproofing been tested?',
    },
  ],
  buying: [
    {
      id: 'buy-ep01',
      episodeNumber: 1,
      title: 'Document check',
      description: 'Confirm title and approvals.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'doc1',
          title: 'Documents',
          body: 'Title deed, sanctioned plan and occupancy certificate protect your purchase.',
        },
      ],
      takeaways: ['Verify title', 'Check OC/CC', 'Review society dues'],
      stage: 'buying',
      checkQuestion: 'Have you verified the key property documents?',
    },
    {
      id: 'buy-ep02',
      episodeNumber: 2,
      title: 'Snag list',
      description: 'Spot defects before handover.',
      duration: '0:30',
      durationSeconds: 30,
      pictureSlides: [
        {
          id: 'sn1',
          title: 'Snagging',
          body: 'Walk every room for cracks, damp, doors, electrical points and water pressure.',
        },
      ],
      takeaways: ['Make a written snag list', 'Photo every defect', 'Fix before final payment'],
      stage: 'buying',
      checkQuestion: 'Have you done a full snag inspection?',
    },
    {
      id: 'buy-ep03',
      episodeNumber: 3,
      title: 'Structure scan',
      description: 'Ask if the frame is sound.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'st1',
          title: 'Structure',
          body: 'Look for unusual cracks, tilting and water damage that may signal structural issues.',
        },
      ],
      takeaways: ['Note crack patterns', 'Check for damp', 'Get an engineer walkthrough'],
      stage: 'buying',
      checkQuestion: 'Has an engineer reviewed the structure?',
    },
  ],
  built: [
    {
      id: 'built-ep01',
      episodeNumber: 1,
      title: 'Crack watch',
      description: 'Know which cracks matter.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'cr1',
          title: 'Cracks',
          body: 'Hairline plaster cracks differ from diagonal structural cracks. Measure and monitor.',
        },
      ],
      takeaways: ['Measure crack width', 'Watch growth', 'Call an expert if widening'],
      stage: 'built',
      checkQuestion: 'Are you monitoring cracks in your building?',
    },
    {
      id: 'built-ep02',
      episodeNumber: 2,
      title: 'Damp & seepage',
      description: 'Find the source, not just the stain.',
      duration: '0:25',
      durationSeconds: 25,
      pictureSlides: [
        {
          id: 'dm1',
          title: 'Damp',
          body: 'Trace water from roof, pipes or ground. Painting alone rarely solves seepage.',
        },
      ],
      takeaways: ['Find the source', 'Fix plumbing leaks', 'Re-check after monsoon'],
      stage: 'built',
      checkQuestion: 'Have you traced the source of any damp?',
    },
    {
      id: 'built-ep03',
      episodeNumber: 3,
      title: 'Safety refresh',
      description: 'Keep electrical and fire basics safe.',
      duration: '0:20',
      durationSeconds: 20,
      pictureSlides: [
        {
          id: 'sf1',
          title: 'Safety',
          body: 'Check MCBs, earthing, fire extinguishers and exit paths once a year.',
        },
      ],
      takeaways: ['Test MCBs', 'Check earthing', 'Keep extinguishers ready'],
      stage: 'built',
      checkQuestion: 'Have you done a basic safety check this year?',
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
    plot: 'Before you build: your 4 checks.',
    planning: 'Planning stage: your 3 checks.',
    construction: 'Under construction: your 3 checks.',
    buying: 'Buying a home: your 3 checks.',
    built: 'Already built: your 3 checks.',
  };
  return map[stage];
}
