import { defaultStyle } from './defaults';
import { uid } from './id';
import { PRESETS } from './presets';
import { SCHEMA_VERSION, type Schedule, type ScheduleEvent } from './types';

/** An invented arts-and-crafts weekend as a ready-made example. Not based on a real event; hosts are teams, never people. */
export function sampleSchedule(): Schedule {
  const R = { hall: uid('r_'), studio: uid('r_'), lab: uid('r_'), garden: uid('r_') };
  const C = {
    ws: uid('c_'),
    contest: uid('c_'),
    talk: uid('c_'),
    long: uid('c_'),
    social: uid('c_'),
    note: uid('c_'),
    closed: uid('c_'),
  };
  const D = { fri: uid('d_'), sat: uid('d_'), sun: uid('d_') };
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

  // Friday
  add(D.fri, ['hall'], '15:00', '16:30', C.talk, 'Doors Open & Check-In', { people: 'Welcome Team', location: 'Front desk' });
  add(D.fri, ['studio', 'lab'], '15:00', '16:30', C.note, 'Before You Start', {
    details: 'Pick up an apron and a name tag at the front desk.\nClosed shoes are needed in the Tool Lab.',
  });
  add(D.fri, ['hall'], '16:30', '17:00', C.talk, 'Welcome & House Tour', { people: 'Welcome Team' });
  add(D.fri, ['studio'], '17:00', '18:30', C.ws, 'Paper Folding Basics', { people: 'Paper Team', details: 'Beginners welcome' });
  add(D.fri, ['lab'], '17:00', '18:30', C.ws, 'Build a Birdhouse', { people: 'Wood Team', details: 'All materials included' });
  add(D.fri, ['garden'], '17:00', '18:00', C.ws, 'Pressed Flower Cards', { people: 'Garden Team' });
  add(D.fri, ['hall'], '18:30', '19:30', C.social, 'Soup & Bread Supper', { details: 'Vegetarian and vegan options' });
  add(D.fri, ['studio', 'lab'], '18:30', '19:30', C.closed, 'Rooms Closed for Cleaning', { reminder: true });
  add(D.fri, ['hall'], '19:30', '21:00', C.contest, 'Tallest Paper Tower', { details: 'Teams of four\nTape is not allowed' });
  add(D.fri, ['studio'], '19:30', '21:00', C.ws, 'Lantern Making', { people: 'Paper Team', details: 'Bring your lantern to the garden afterwards' });
  add(D.fri, ['garden'], '21:00', '22:00', C.social, 'Lantern Walk', { location: 'Meet at the garden gate' });
  add(D.fri, ['hall', 'studio'], '22:00', '00:30', C.social, 'Board Games & Cocoa');

  // Saturday
  add(D.sat, [], '09:00', '09:30', C.social, 'Coffee & Morning Announcements');
  add(D.sat, ['hall'], '09:30', '10:30', C.talk, 'Where Colors Come From', { people: 'Dye Team', details: 'Talk with samples to touch' });
  add(D.sat, ['studio'], '09:30', '11:00', C.ws, 'Watercolor Skies', { people: 'Paint Team', details: 'All levels' });
  add(D.sat, ['lab'], '09:30', '12:30', C.long, 'Make a Three-Legged Stool', {
    people: 'Wood Team',
    details: 'Three-hour session\nSign up at the front desk',
  });
  add(D.sat, ['garden'], '10:00', '11:30', C.ws, 'Natural Dye Pots', { people: 'Dye Team', details: 'Wear something you can stain' });
  add(D.sat, ['hall'], '10:30', '12:30', C.contest, 'Cardboard Boat Build', { details: 'Design\nBuild\nFloat test' });
  add(D.sat, ['studio'], '11:00', '12:30', C.ws, 'Block Printing on Fabric', { people: 'Print Team', details: 'Bring a plain tote or shirt' });
  add(D.sat, ['hall', 'studio', 'lab'], '12:30', '13:30', C.closed, 'Lunch Break: Indoor Rooms Closed', { reminder: true });
  add(D.sat, ['garden'], '12:30', '13:30', C.social, 'Picnic Lunch', { details: 'Moves to the Main Hall if it rains' });
  add(D.sat, ['hall'], '13:30', '16:00', C.social, 'Swap Table & Open Making', { details: 'Bring spare supplies, take what you need' });
  add(D.sat, ['studio'], '13:30', '15:00', C.ws, 'Hand-Built Clay Mugs', { people: 'Clay Team', details: 'Beginners welcome' });
  add(D.sat, ['lab'], '13:30', '14:30', C.ws, 'Fix a Wobbly Chair', { people: 'Repair Team' });
  add(D.sat, ['garden'], '13:30', '15:30', C.long, 'Willow Basket Weaving', { people: 'Garden Team', details: 'Two-hour session\nLimited to 12 places' });
  add(D.sat, ['lab'], '14:30', '16:00', C.ws, 'Simple Circuits with Lights', { people: 'Electronics Team', details: 'Ages 12 and up' });
  add(D.sat, ['studio'], '15:00', '16:00', C.ws, 'Glazing for Beginners', { people: 'Clay Team' });
  add(D.sat, ['hall'], '16:00', '17:30', C.contest, 'Mystery Box Challenge', { details: 'Round one\nRound two\nFinal' });
  add(D.sat, ['studio', 'lab'], '16:00', '17:30', C.note, 'Kiln Drop-Off', {
    details: 'Leave clay pieces on the marked shelf by 5:30 PM to have them fired overnight.',
  });
  add(D.sat, ['hall'], '19:00', '20:00', C.talk, 'Show & Tell', { details: 'Three minutes each, everyone welcome' });
  add(D.sat, ['hall', 'studio'], '20:00', '00:00', C.social, 'Costume Craft Party', { details: 'Wear something you made' });
  add(D.sat, ['garden'], '20:30', '23:00', C.social, 'Campfire Stories', { location: 'Fire pit' });
  add(D.sat, ['hall'], '00:00', '01:30', C.social, 'Late-Night Knitting Circle');

  // Sunday
  add(D.sun, ['garden'], '09:00', '10:00', C.social, 'Slow Breakfast');
  add(D.sun, ['hall'], '10:00', '11:00', C.talk, 'Setting Up a Tiny Workspace', { people: 'Repair Team' });
  add(D.sun, ['studio'], '10:00', '12:00', C.long, 'Stitch Your Own Notebook', { people: 'Paper Team', details: 'Two-hour session\nSign up at the front desk' });
  add(D.sun, ['lab'], '10:00', '11:00', C.ws, 'Sharpening Hand Tools', { people: 'Wood Team', details: 'Bring one tool of your own' });
  add(D.sun, ['garden'], '10:30', '12:00', C.ws, 'Kite Making', { people: 'Garden Team', details: 'All ages' });
  add(D.sun, ['hall'], '11:00', '12:00', C.ws, 'Mending Clothes by Hand', { people: 'Textile Team' });
  add(D.sun, ['lab'], '11:00', '12:00', C.ws, 'Wire Sculpture', { people: 'Metal Team' });
  add(D.sun, ['hall', 'studio'], '12:00', '13:00', C.social, 'Leftovers Lunch');
  add(D.sun, ['garden'], '13:00', '14:00', C.contest, 'Kite Flying Contest', { details: 'Longest flight\nBest decoration' });
  add(D.sun, ['studio', 'lab'], '13:00', '14:30', C.note, 'Collect Your Projects', { details: 'Fired clay pieces are on the shelf by the door.' });
  add(D.sun, ['hall'], '14:30', '15:30', C.talk, 'Prizes & Goodbye');
  add(D.sun, [], '15:30', '16:30', C.closed, 'Pack-Up: All Rooms Closed', { reminder: true });

  const style = defaultStyle();
  const palette = PRESETS[0].categories;
  const now = Date.now();
  return {
    schemaVersion: SCHEMA_VERSION,
    id: uid('s_'),
    name: 'Craft Weekend (example)',
    title: '',
    linkDates: true,
    footer: 'Thanks for making things with us!',
    rooms: [
      { id: R.hall, name: 'Main Hall' },
      { id: R.studio, name: 'Art Studio' },
      { id: R.lab, name: 'Tool Lab' },
      { id: R.garden, name: 'Garden' },
    ],
    categories: [
      { id: C.ws, name: 'Workshops', color: palette[0], textColor: '', themeColor: 0, showInFilter: true },
      { id: C.contest, name: 'Contests', color: palette[1], textColor: '', themeColor: 1, showInFilter: true },
      { id: C.talk, name: 'Talks & Gatherings', color: palette[2], textColor: '', themeColor: 2, showInFilter: true },
      { id: C.long, name: 'Long Sessions', color: palette[3], textColor: '', themeColor: 3, showInFilter: true },
      { id: C.social, name: 'Social', color: palette[4], textColor: '', themeColor: 4, showInFilter: true },
      { id: C.note, name: 'Notes', color: palette[5], textColor: '', themeColor: 5, showInFilter: true },
      { id: C.closed, name: 'Closed', color: palette[6], textColor: '', themeColor: 6, showInFilter: false },
    ],
    days: [
      {
        id: D.fri,
        name: 'Friday',
        subtitle: 'Settling In',
        notes: 'Check-in stays open until 8 PM.',
        roomIds: [R.hall, R.studio, R.lab, R.garden],
        date: '2027-06-11',
        dayStart: '06:00',
      },
      {
        id: D.sat,
        name: 'Saturday',
        subtitle: 'Hands-On Day',
        notes: 'Long sessions need a sign-up at the front desk.\nPlease leave each table as you found it.',
        roomIds: [R.hall, R.studio, R.lab, R.garden],
        date: '2027-06-12',
        dayStart: '06:00',
      },
      {
        id: D.sun,
        name: 'Sunday',
        subtitle: '',
        notes: 'Take all finished projects home by 3:30 PM.',
        roomIds: [R.hall, R.studio, R.lab, R.garden],
        date: '2027-06-13',
        dayStart: '06:00',
      },
    ],
    events,
    style,
    createdAt: now,
    updatedAt: now,
  };
}
