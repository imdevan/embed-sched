import { defaultStyle } from './defaults';
import { uid } from './id';
import { SCHEMA_VERSION, type Schedule, type ScheduleEvent } from './types';

/** A weekend dance event schedule as a ready-made example. */
export function sampleSchedule(): Schedule {
  const R = { gb: uid('r_'), ab: uid('r_'), ef: uid('r_') };
  const C = {
    ws: uid('c_'),
    comp: uid('c_'),
    awards: uid('c_'),
    intensive: uid('c_'),
    social: uid('c_'),
    note: uid('c_'),
    closed: uid('c_'),
  };
  const D = { thu: uid('d_'), fri: uid('d_'), sat: uid('d_'), sun: uid('d_') };
  const events: ScheduleEvent[] = [];
  const add = (
    dayId: string,
    rooms: (keyof typeof R)[],
    start: string,
    end: string,
    categoryId: string,
    title: string,
    extra: Partial<ScheduleEvent> = {},
  ) =>
    events.push({
      id: uid('e_'),
      dayId,
      roomIds: rooms.map((r) => R[r]),
      start,
      end,
      title,
      people: '',
      location: '',
      details: '',
      categoryId,
      reminder: categoryId === C.note,
      ...extra,
    });

  const BIB = 'You must register AND pick up your bib at least 2 hours before your competition block.';
  const WSDC =
    'Proof of WSDC level required (registry number on device or printout).\nNon-competitors must have prior coach approval.\nVerification will be checked at the door.';

  // Thursday
  add(D.thu, [], '19:30', '20:00', C.social, 'Open Dancing for Workshop Participants');
  add(D.thu, [], '20:00', '21:00', C.ws, 'Opening Workshop', { people: 'Justin Time & Polly Rhythm' });
  add(D.thu, [], '21:00', '03:30', C.social, 'Social Dancing!');

  // Friday
  add(D.fri, ['gb'], '13:00', '14:00', C.ws, 'Anchors Aweigh', { people: 'Rhoda Boat', details: 'All Levels' });
  add(D.fri, ['gb'], '14:00', '15:00', C.ws, 'Sugar Push It Real Good', { people: 'Candy Kane', details: 'All Levels' });
  add(D.fri, ['gb'], '15:00', '16:00', C.ws, 'Whip It Good', { people: 'Lash Larue', details: 'All Levels' });
  add(D.fri, ['gb'], '16:00', '17:00', C.ws, 'Musicality for the Rhythmically Challenged', { people: 'Bea Tmatch', details: 'All Levels' });
  add(D.fri, ['gb'], '17:00', '18:00', C.ws, 'Bumper Cars No More', { people: 'Al Lee Way', details: 'Floor Craft' });
  add(D.fri, ['ab', 'ef'], '13:00', '15:00', C.note, 'Reminder', { details: BIB });
  add(D.fri, ['ab'], '16:00', '17:00', C.ws, 'Connect Four: Partner Connection', { people: 'Hugh Nison', details: 'All Levels' });
  add(D.fri, ['ab'], '17:00', '18:00', C.ws, 'Judge Me Gently', { people: 'Mark Scorecard', details: 'WSDC Intermediate+ Competitor Prep' });
  add(D.fri, ['ef'], '15:00', '18:00', C.intensive, '3 Hour Intensive', {
    people: 'Sal Sa & Cha Cha Rodriguez',
    details: 'All Levels\n(Separate Payment Required)',
  });
  add(D.fri, ['gb'], '18:00', '19:00', C.comp, 'Floor Trials', { details: 'Only One Hour', reminder: true });
  add(D.fri, ['ab'], '18:00', '19:00', C.ws, 'Bib There, Done That', { details: 'Novice Competitor Workshop Prep' });
  add(D.fri, ['gb'], '19:00', '19:30', C.social, 'Open Dancing');
  add(D.fri, ['gb'], '19:30', '20:00', C.awards, 'Opening Ceremonies');
  add(D.fri, ['gb'], '20:00', '22:00', C.comp, 'All American – Prelims');
  add(D.fri, ['gb'], '22:00', '22:30', C.comp, 'AS/Champ SS Prelims');
  add(D.fri, ['gb'], '22:30', '23:00', C.comp, 'All American Finals');
  add(D.fri, ['gb'], '23:00', '00:00', C.comp, 'AS/Champs SS Spotlight Finals');
  add(D.fri, ['ab', 'ef'], '19:00', '00:00', C.note, 'Please Note for WSDC Leveled Workshops', { details: WSDC });
  add(D.fri, ['gb'], '00:00', '06:30', C.social, 'Social Dancing', { people: 'GLOW TIME til 2 AM' });
  add(D.fri, ['ab', 'ef'], '00:30', '06:30', C.awards, "Masters' Party", { location: 'Kemper Suite' });

  // Saturday
  add(D.sat, ['gb'], '10:00', '11:15', C.closed, 'Ballroom Closed for Floor Trials', { details: 'Draw for Order at 10 AM', reminder: true });
  add(D.sat, ['ab'], '10:00', '11:00', C.ws, 'Tuck It, Turn It, Own It', { people: 'Twyla Turner', details: 'WSDC Novice+' });
  add(D.sat, ['ef'], '10:00', '11:00', C.ws, 'Asking Without Awkwarding', { details: 'Social Dancer' });
  add(D.sat, ['ab'], '11:00', '12:00', C.ws, 'Syncopation Station', { people: 'Tripp L. Step', details: 'WSDC Intermediate+' });
  add(D.sat, ['ef'], '11:00', '13:00', C.intensive, 'Intermediate/Advanced Intensive', {
    details: '(Separate Payment Required)',
  });
  add(D.sat, ['gb'], '11:15', '11:45', C.social, 'Open Dancing in Grand Ballroom');
  add(D.sat, ['gb'], '11:45', '12:00', C.comp, 'Comp Line-Ups', { details: 'Novice Heat 1 & 2 must be lined up at this time' });
  add(D.sat, ['gb'], '12:00', '16:30', C.comp, 'Novice & Newcomer J&J', {
    details:
      'Novice J&J Prelims\nNewcomer J&J Prelims\nNovice Quarters\nNewcomer Semis\nNovice Semis\nNewcomer Finals\nNovice Finals',
  });
  add(D.sat, ['ab'], '12:00', '13:00', C.ws, 'Arms Race: Styling for Leads', { people: 'Elle Bow', details: 'All Levels' });
  add(D.sat, ['ab'], '13:00', '14:00', C.ws, 'Follow That Follow', { details: 'All Levels' });
  add(D.sat, ['ef'], '13:00', '14:00', C.ws, 'Lead Me Not Into Temptation', { people: 'Guy Ding', details: 'WSDC Advanced+' });
  add(D.sat, ['ab'], '14:00', '15:00', C.ws, 'Star Power', { people: 'Stella Performance', details: 'WSDC All Star' });
  add(D.sat, ['ef'], '14:00', '15:00', C.ws, 'Hip Hip Hooray: Body Isolation', { people: 'Shake Spear', details: 'All Levels' });
  add(D.sat, ['ab', 'ef'], '15:00', '16:30', C.closed, 'Reset for Beginner Boot Camp');
  add(D.sat, ['gb'], '16:30', '19:00', C.comp, 'Intermediate & Advanced J&J', {
    details:
      'Intermediate J&J Prelims\nAdvanced J&J Prelims\nIntermediate J&J Semis\nAdvanced J&J Semis\nIntermediate J&J Finals\nAdvanced J&J Finals',
  });
  add(D.sat, ['ab', 'ef'], '16:30', '19:00', C.awards, 'Beginner Boot Camp');
  add(D.sat, ['gb'], '19:00', '20:00', C.closed, 'Ballroom Closed for Dinner Break/Cleaning', {
    details: 'Floor Available for Exhibition Practice',
    reminder: true,
  });
  add(D.sat, ['ab', 'ef'], '19:00', '20:00', C.social, 'Open Dancing');
  add(D.sat, ['gb'], '20:00', '20:30', C.social, 'Ballroom Open', { people: 'Dress Up, Dress Down, Dress for You' });
  add(D.sat, ['gb'], '20:30', '21:00', C.comp, 'Exhibitions');
  add(D.sat, ['gb'], '21:00', '22:00', C.comp, 'Rising Star');
  add(D.sat, ['gb'], '22:00', '23:45', C.comp, 'Champions J&J', {
    details: 'Champions J&J Prelims\nChampions J&J Spotlight Finals',
  });
  add(D.sat, ['ab', 'ef'], '20:00', '00:00', C.note, 'Access & Safety Form', { details: 'QR code TBD' });
  add(D.sat, ['gb'], '23:45', '00:00', C.awards, 'Awards and Group Photo');
  add(D.sat, ['gb'], '00:00', '07:30', C.social, 'Social Dancing');
  add(D.sat, ['ab', 'ef'], '00:00', '02:00', C.awards, 'Queer Party', {
    location: 'Kemper Suite',
    details: 'Immediately after Awards to 2 AM',
  });

  // Sunday
  add(D.sun, ['gb'], '10:00', '11:00', C.ws, 'Survive the Social', { details: 'Social Dancer' });
  add(D.sun, ['ab'], '10:00', '11:00', C.ws, 'Pass the Pass', { people: 'Lefty Side', details: 'All Levels' });
  add(D.sun, ['ef'], '10:00', '12:00', C.intensive, 'Authentic Expression While Fulfilling the Qualities that Define WCS', {
    people: 'Anita Partner',
    details: 'Intensive · Separate Payment Required',
  });
  add(D.sun, ['gb'], '11:00', '12:00', C.ws, 'Slot Machine', { people: 'Jack Pott', details: 'All Levels' });
  add(D.sun, ['ab'], '11:00', '12:00', C.ws, 'Bone Up on Alignment', { people: 'Spina Straight', details: 'Franklin Method' });
  add(D.sun, ['gb'], '12:00', '12:15', C.social, 'Open Dancing');
  add(D.sun, ['ab'], '12:00', '13:00', C.ws, 'Blues Clues', { details: 'Social' });
  add(D.sun, ['gb'], '12:15', '12:30', C.comp, 'High-Low SS – Low Lead Line-up');
  add(D.sun, ['gb'], '12:30', '14:30', C.comp, 'High-Low Strictly Swing', {
    details: 'High-Low SS – Low Lead Prelims\nHigh-Low SS – Low Follows Prelims\nHigh-Low – Low Leads Finals\nHigh-Low – Low Follows Finals',
  });
  add(D.sun, ['ab'], '13:00', '14:00', C.ws, 'Spin Doctor', { people: 'Dee Zee', details: 'Social' });
  add(D.sun, ['ef'], '13:00', '14:00', C.ws, 'Footwork Fiesta', { people: 'Phil Mysole' });
  add(D.sun, ['ab'], '14:00', '15:00', C.ws, 'Breaking the Pattern');
  add(D.sun, ['ef'], '14:00', '15:00', C.ws, 'Swing State of Mind', { people: 'Sway Z. Daze' });
  add(D.sun, ['gb'], '14:30', '17:15', C.comp, 'Masters & All-Star J&J', {
    details: 'Masters J&J Prelims\nAll-Star J&J Prelims\nMasters J&J Finals\nAll-Star J&J Spotlight Finals',
  });
  add(D.sun, ['ab'], '15:00', '16:00', C.ws, 'Dip It Low (Safely)', { people: 'Lowe Ryder' });
  add(D.sun, ['ab'], '16:00', '20:30', C.note, 'InstaFeedback Form', { details: 'QR code TBD' });
  add(D.sun, ['gb'], '17:30', '18:00', C.awards, 'Awards & Closing Ceremony');
  add(D.sun, ['gb'], '18:00', '20:30', C.closed, 'Grand Ballroom is Now Closed');
  add(D.sun, ['ef'], '19:30', '20:30', C.ws, 'Free Community Workshop: Swing Out Loud', { people: 'Cam Unity' });
  add(D.sun, ['gb', 'ab'], '20:30', '04:30', C.social, 'Sunday Night Social Dancing', {
    details: 'Head over to Evergreen EF! →',
  });
  add(D.sun, ['ef'], '20:30', '04:30', C.social, 'FREE Social Dance', { location: 'Evergreen EF' });

  const style = defaultStyle();
  const now = Date.now();
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid('s_'),
    name: 'Weekend Event (example)',
    title: '',
    linkDates: true,
    footer: 'See you next year! April 13–16, 2028',
    rooms: [
      { id: R.gb, name: 'Grand Ballroom' },
      { id: R.ab, name: 'Evergreen AB' },
      { id: R.ef, name: 'Evergreen EF' },
    ],
    categories: [
      { id: C.ws, name: 'Workshops', color: '#fbe3d6', textColor: '', showInFilter: true },
      { id: C.comp, name: 'Competitions', color: '#b4a7d6', textColor: '', showInFilter: true },
      { id: C.awards, name: 'Awards & Other', color: '#a8d08d', textColor: '', showInFilter: true },
      { id: C.intensive, name: 'Intensives', color: '#ea9999', textColor: '', showInFilter: true },
      { id: C.social, name: 'Social Dancing', color: '#ff2bd6', textColor: '#ffffff', showInFilter: true },
      { id: C.note, name: 'Notes', color: '#ffe599', textColor: '', showInFilter: true },
      { id: C.closed, name: 'Closed', color: '#5a5c60', textColor: '#e6e7ea', showInFilter: false },
    ],
    days: [
      { id: D.thu, name: 'Thursday', subtitle: 'Grand Ballroom', notes: '', roomIds: [R.gb], date: '2026-04-02', dayStart: '06:00' },
      {
        id: D.fri,
        name: 'Friday',
        subtitle: 'Glow Time',
        notes: 'Black lights will be on til 2 AM.',
        roomIds: [R.gb, R.ab, R.ef],
        date: '2026-04-03',
        dayStart: '07:00',
      },
      {
        id: D.sat,
        name: 'Saturday',
        subtitle: 'Dress Up, Dress Down, Dress for You',
        notes: 'Reminder: ' + BIB,
        roomIds: [R.gb, R.ab, R.ef],
        date: '2026-04-04',
        dayStart: '08:00',
      },
      {
        id: D.sun,
        name: 'Sunday',
        subtitle: '',
        notes:
          'You must register and pick up your bib if needed for Sunday competitions by 10:00 AM.\nWSDC Workshops: WSDC level verification required (registry # on device/printout) or prior coach approval. Will be checked at the door.',
        roomIds: [R.gb, R.ab, R.ef],
        date: '2026-04-05',
        dayStart: '08:00',
      },
    ],
    events,
    style,
    createdAt: now,
    updatedAt: now,
  };
}
