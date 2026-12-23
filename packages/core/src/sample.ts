import { defaultStyle } from './defaults';
import { uid } from './id';
import { PRESETS } from './presets';
import { SCHEMA_VERSION, type Schedule, type ScheduleEvent } from './types';

/** A weekend dance event schedule as a ready-made example. */
export function sampleSchedule(): Schedule {
  const R = { main: uid('r_'), willow: uid('r_'), cedar: uid('r_') };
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
      image: '',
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
  add(D.fri, ['main'], '13:00', '14:00', C.ws, 'Anchors Aweigh', { people: 'Rhoda Boat', details: 'All Levels' });
  add(D.fri, ['main'], '14:00', '15:00', C.ws, 'Sugar Push It Real Good', { people: 'Candy Kane', details: 'All Levels' });
  add(D.fri, ['main'], '15:00', '16:00', C.ws, 'Whip It Good', { people: 'Lash Larue', details: 'All Levels' });
  add(D.fri, ['main'], '16:00', '17:00', C.ws, 'Musicality for the Rhythmically Challenged', { people: 'Bea Tmatch', details: 'All Levels' });
  add(D.fri, ['main'], '17:00', '18:00', C.ws, 'Bumper Cars No More', { people: 'Al Lee Way', details: 'Floor Craft' });
  add(D.fri, ['willow', 'cedar'], '13:00', '15:00', C.note, 'Reminder', { details: BIB });
  add(D.fri, ['willow'], '16:00', '17:00', C.ws, 'Connect Four: Partner Connection', { people: 'Hugh Nison', details: 'All Levels' });
  add(D.fri, ['willow'], '17:00', '18:00', C.ws, 'Judge Me Gently', { people: 'Mark Scorecard', details: 'WSDC Intermediate+ Competitor Prep' });
  add(D.fri, ['cedar'], '15:00', '18:00', C.intensive, '3 Hour Intensive', {
    people: 'Sal Sa & Cha Cha Rodriguez',
    details: 'All Levels\n(Separate Payment Required)',
  });
  add(D.fri, ['main'], '18:00', '19:00', C.comp, 'Floor Trials', { details: 'Only One Hour', reminder: true });
  add(D.fri, ['willow'], '18:00', '19:00', C.ws, 'Bib There, Done That', { details: 'Novice Competitor Workshop Prep' });
  add(D.fri, ['main'], '19:00', '19:30', C.social, 'Open Dancing');
  add(D.fri, ['main'], '19:30', '20:00', C.awards, 'Opening Ceremonies');
  add(D.fri, ['main'], '20:00', '22:00', C.comp, 'All American – Prelims');
  add(D.fri, ['main'], '22:00', '22:30', C.comp, 'AS/Champ SS Prelims');
  add(D.fri, ['main'], '22:30', '23:00', C.comp, 'All American Finals');
  add(D.fri, ['main'], '23:00', '00:00', C.comp, 'AS/Champs SS Spotlight Finals');
  add(D.fri, ['willow', 'cedar'], '19:00', '00:00', C.note, 'Please Note for WSDC Leveled Workshops', { details: WSDC });
  add(D.fri, ['main'], '00:00', '06:30', C.social, 'Social Dancing', { people: 'Medievil Theme' });
  add(D.fri, ['willow', 'cedar'], '00:30', '06:30', C.awards, 'Silver Foxtrot Soirée', { location: 'Lindy Loft' });

  // Saturday
  add(D.sat, ['main'], '10:00', '11:15', C.closed, 'Ballroom Closed for Floor Trials', { details: 'Draw for Order at 10 AM', reminder: true });
  add(D.sat, ['willow'], '10:00', '11:00', C.ws, 'Tuck It, Turn It, Own It', { people: 'Twyla Turner', details: 'WSDC Novice+' });
  add(D.sat, ['cedar'], '10:00', '11:00', C.ws, 'Asking Without Awkwarding', { details: 'Social Dancer' });
  add(D.sat, ['willow'], '11:00', '12:00', C.ws, 'Syncopation Station', { people: 'Tripp L. Step', details: 'WSDC Intermediate+' });
  add(D.sat, ['cedar'], '11:00', '13:00', C.intensive, 'Intermediate/Advanced Intensive', {
    details: '(Separate Payment Required)',
  });
  add(D.sat, ['main'], '11:15', '11:45', C.social, 'Open Dancing in Starlight Ballroom');
  add(D.sat, ['main'], '11:45', '12:00', C.comp, 'Comp Line-Ups', { details: 'Novice Heat 1 & 2 must be lined up at this time' });
  add(D.sat, ['main'], '12:00', '16:30', C.comp, 'Novice & Newcomer J&J', {
    details:
      'Novice J&J Prelims\nNewcomer J&J Prelims\nNovice Quarters\nNewcomer Semis\nNovice Semis\nNewcomer Finals\nNovice Finals',
  });
  add(D.sat, ['willow'], '12:00', '13:00', C.ws, 'Arms Race: Styling for Leads', { people: 'Elle Bow', details: 'All Levels' });
  add(D.sat, ['willow'], '13:00', '14:00', C.ws, 'Follow That Follow', { details: 'All Levels' });
  add(D.sat, ['cedar'], '13:00', '14:00', C.ws, 'Lead Me Not Into Temptation', { people: 'Guy Ding', details: 'WSDC Advanced+' });
  add(D.sat, ['willow'], '14:00', '15:00', C.ws, 'Star Power', { people: 'Stella Performance', details: 'WSDC All Star' });
  add(D.sat, ['cedar'], '14:00', '15:00', C.ws, 'Hip Hip Hooray: Body Isolation', { people: 'Shake Spear', details: 'All Levels' });
  add(D.sat, ['willow', 'cedar'], '15:00', '16:30', C.closed, 'Reset for Beginner Boot Camp');
  add(D.sat, ['main'], '16:30', '19:00', C.comp, 'Intermediate & Advanced J&J', {
    details:
      'Intermediate J&J Prelims\nAdvanced J&J Prelims\nIntermediate J&J Semis\nAdvanced J&J Semis\nIntermediate J&J Finals\nAdvanced J&J Finals',
  });
  add(D.sat, ['willow', 'cedar'], '16:30', '19:00', C.awards, 'Beginner Boot Camp');
  add(D.sat, ['main'], '19:00', '20:00', C.closed, 'Ballroom Closed for Dinner Break/Cleaning', {
    details: 'Floor Available for Exhibition Practice',
    reminder: true,
  });
  add(D.sat, ['willow', 'cedar'], '19:00', '20:00', C.social, 'Open Dancing');
  add(D.sat, ['main'], '20:00', '20:30', C.social, 'Ballroom Open', {
    people: 'Pajama Party',
  });
  add(D.sat, ['main'], '20:30', '21:00', C.comp, 'Exhibitions');
  add(D.sat, ['main'], '21:00', '22:00', C.comp, 'Rising Star');
  add(D.sat, ['main'], '22:00', '23:45', C.comp, 'Champions J&J', {
    details: 'Champions J&J Prelims\nChampions J&J Spotlight Finals',
  });
  add(D.sat, ['willow', 'cedar'], '20:00', '00:00', C.note, 'Access & Safety Form', { details: 'QR code TBD' });
  add(D.sat, ['main'], '23:45', '00:00', C.awards, 'Awards and Group Photo');
  add(D.sat, ['main'], '00:00', '07:30', C.social, 'Social Dancing');
  add(D.sat, ['willow', 'cedar'], '00:00', '02:00', C.awards, 'Pride & Groove Party', {
    location: 'Lindy Loft',
    details: 'Immediately after Awards to 2 AM',
  });

  // Sunday
  add(D.sun, ['main'], '10:00', '11:00', C.ws, 'Survive the Social', { details: 'Social Dancer' });
  add(D.sun, ['willow'], '10:00', '11:00', C.ws, 'Pass the Pass', { people: 'Lefty Side', details: 'All Levels' });
  add(D.sun, ['cedar'], '10:00', '12:00', C.intensive, 'Authentic Expression While Fulfilling the Qualities that Define WCS', {
    people: 'Anita Partner',
    details: 'Intensive · Separate Payment Required',
  });
  add(D.sun, ['main'], '11:00', '12:00', C.ws, 'Slot Machine', { people: 'Jack Pott', details: 'All Levels' });
  add(D.sun, ['willow'], '11:00', '12:00', C.ws, 'Bone Up on Alignment', { people: 'Spina Straight', details: 'Franklin Method' });
  add(D.sun, ['main'], '12:00', '12:15', C.social, 'Open Dancing');
  add(D.sun, ['willow'], '12:00', '13:00', C.ws, 'Blues Clues', { details: 'Social' });
  add(D.sun, ['main'], '12:15', '12:30', C.comp, 'High-Low SS – Low Lead Line-up');
  add(D.sun, ['main'], '12:30', '14:30', C.comp, 'High-Low Strictly Swing', {
    details: 'High-Low SS – Low Lead Prelims\nHigh-Low SS – Low Follows Prelims\nHigh-Low – Low Leads Finals\nHigh-Low – Low Follows Finals',
  });
  add(D.sun, ['willow'], '13:00', '14:00', C.ws, 'Spin Doctor', { people: 'Dee Zee', details: 'Social' });
  add(D.sun, ['cedar'], '13:00', '14:00', C.ws, 'Footwork Fiesta', { people: 'Phil Mysole' });
  add(D.sun, ['willow'], '14:00', '15:00', C.ws, 'Breaking the Pattern');
  add(D.sun, ['cedar'], '14:00', '15:00', C.ws, 'Swing State of Mind', { people: 'Sway Z. Daze' });
  add(D.sun, ['main'], '14:30', '17:15', C.comp, 'Masters & All-Star J&J', {
    details: 'Masters J&J Prelims\nAll-Star J&J Prelims\nMasters J&J Finals\nAll-Star J&J Spotlight Finals',
  });
  add(D.sun, ['willow'], '15:00', '16:00', C.ws, 'Dip It Low (Safely)', { people: 'Lowe Ryder' });
  add(D.sun, ['willow'], '16:00', '20:30', C.note, 'InstaFeedback Form', { details: 'QR code TBD' });
  add(D.sun, ['main'], '17:30', '18:00', C.awards, 'Awards & Closing Ceremony');
  add(D.sun, ['main'], '18:00', '20:30', C.closed, 'Starlight Ballroom is Now Closed');
  add(D.sun, ['cedar'], '19:30', '20:30', C.ws, 'Free Community Workshop: Swing Out Loud', { people: 'Cam Unity' });
  add(D.sun, ['main', 'willow'], '20:30', '04:30', C.social, 'Sunday Night Social Dancing', {
    details: 'Head over to Cedar Room! →',
  });
  add(D.sun, ['cedar'], '20:30', '04:30', C.social, 'FREE Social Dance', { location: 'Cedar Room' });

  const style = defaultStyle();
  const palette = PRESETS[0].categories;
  const now = Date.now();
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid('s_'),
    name: 'Weekend Event (example)',
    title: '',
    linkDates: true,
    footer: 'See you next year! April 13–16, 2028',
    rooms: [
      { id: R.main, name: 'Starlight Ballroom' },
      { id: R.willow, name: 'Willow Room' },
      { id: R.cedar, name: 'Cedar Room' },
    ],
    categories: [
      { id: C.ws, name: 'Workshops', color: palette[0], textColor: '', themeColor: 0, showInFilter: true },
      { id: C.comp, name: 'Competitions', color: palette[1], textColor: '', themeColor: 1, showInFilter: true },
      { id: C.awards, name: 'Awards & Other', color: palette[2], textColor: '', themeColor: 2, showInFilter: true },
      { id: C.intensive, name: 'Intensives', color: palette[3], textColor: '', themeColor: 3, showInFilter: true },
      { id: C.social, name: 'Social Dancing', color: palette[4], textColor: '', themeColor: 4, showInFilter: true },
      { id: C.note, name: 'Notes', color: palette[5], textColor: '', themeColor: 5, showInFilter: true },
      { id: C.closed, name: 'Closed', color: palette[6], textColor: '', themeColor: 6, showInFilter: false },
    ],
    days: [
      { id: D.thu, name: 'Thursday', subtitle: 'Starlight Ballroom', notes: '', roomIds: [R.main], date: '2026-04-02', dayStart: '06:00' },
      {
        id: D.fri,
        name: 'Friday',
        subtitle: 'Glow Time',
        notes: 'Black lights will be on til 2 AM.',
        roomIds: [R.main, R.willow, R.cedar],
        date: '2026-04-03',
        dayStart: '07:00',
      },
      {
        id: D.sat,
        name: 'Saturday',
        subtitle: 'Dress Up, Dress Down, Dress for You',
        notes: 'Reminder: ' + BIB,
        roomIds: [R.main, R.willow, R.cedar],
        date: '2026-04-04',
        dayStart: '08:00',
      },
      {
        id: D.sun,
        name: 'Sunday',
        subtitle: '',
        notes:
          'You must register and pick up your bib if needed for Sunday competitions by 10:00 AM.\nWSDC Workshops: WSDC level verification required (registry # on device/printout) or prior coach approval. Will be checked at the door.',
        roomIds: [R.main, R.willow, R.cedar],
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
