/* Everything the grown-up reads. "first" always happens with the real toy, before the screen is touched. */
const STAGES = [
  { key: 'go', name: 'It goes', age: '12–18 months', short: '12–18 mo' },
  { key: 'peek', name: 'Peek inside', age: '18 months–3', short: '18 mo–3' },
  { key: 'pass', name: 'Pass it on', age: '3–5', short: '3–5' },
  { key: 'why', name: 'Cut it open', age: '5 and up', short: '5 and up' }
];
const WORDS = {
  car: {
    name: 'Car', names: { push: 'engine', pass: 'shaft', roll: 'wheels' }, take: 'shaft',
    s: [
      { first: 'Push the real car together, hand over hand. Then lay it on its side and spin one wheel. A dot of washable marker on the wheel shows it turning.', say: ['Push! It goes.', 'Round and round.', 'Stop.'], know: 'One push, one result, started by a hand. That is the whole lesson at this age. Say the words before the touch, then wait.' },
      { first: 'Pull the top off the real toy together. Wood inside! Then lift the hood of your own car, engine off and cold, and look in.', say: ['Open. Look inside!', 'That is the engine.', 'The engine makes it go.'], know: 'The peek is the fun. The idea that insides make a thing work usually arrives around three or four, so do not push the explanation.' },
      { first: 'Stand three blocks in a row. Push the first and watch the last one move.', say: ['The engine turns the shaft.', 'The shaft turns the wheels.', 'If we take the shaft out, will it go?'], know: 'Ask before you touch: a guess first makes the answer matter. This one is laid out like a Mazda MX-5: engine in front, long shaft, driven wheels at the back. It is in third gear, so the engine turns about six times for each turn of the wheels. In first it would turn nearly fifteen times.' },
      { first: 'Act it out: breathe in, hold it tight, clap, blow out.', say: ['In.', 'Squeeze.', 'Pop!', 'Out.'], know: 'Air and fuel come in, get squeezed, and a spark lights them. The hot gas pushes the piston down. Only one stroke in four does any pushing, so a car has several cylinders that take turns.' }
    ], beats: ['Pop!', 'Out', 'In', 'Squeeze'], order: [2, 3, 0, 1],
    labels: { a: 'way in', b: 'piston', c: 'crank', d: 'way out' }
  },
  // the police car: six cylinders in a V, in front
  police: {
    name: 'Car', names: { push: 'engine', pass: 'shaft', roll: 'wheels' }, take: 'shaft',
    s: [
      null,
      { first: 'Pull the top off the real toy together. Wood inside! Then lift the hood of your own car, engine off and cold, and look in.', say: ['Open. Look inside!', 'That is the engine.', 'The engine makes it go.'], know: 'This engine has six cylinders in two rows that lean apart. From the front they make a letter V, so it is called a V6. Most new police cars in North America have one; the older ones often had a V8, with two more. At this age the peek is the fun, so do not push the explanation.' },
      { first: 'Stand three blocks in a row. Push the first and watch the last one move.', say: ['The engine turns the shaft.', 'The shaft turns the wheels.', 'If we take the shaft out, will it go?'], know: 'Ask before you touch: a guess first makes the answer matter. The engine is in front, with a long shaft to the back wheels. Two short rows side by side take up less length than six in a line, which is why so many cars use a V.' },
      null
    ]
  },
  vee: {
    name: 'V6', names: {}, take: '',
    s: [null, null, null, { first: 'Make a V with your two arms. Push one fist up, then the other, never both at once.', say: ['In.', 'Squeeze.', 'Pop!', 'Out.'], know: 'These are two of the six cylinders of a V6. They lean apart and push on the same crank. The right one pops a third of a turn after the left one, and with three pairs like this there is always one pushing. The words below follow the left one. Air comes in down the middle and leaves on the outside.' }],
    beats: ['Pop!', 'Out', 'In', 'Squeeze'], order: [2, 3, 0, 1],
    labels: { a: 'way in', b: 'piston', c: 'crank', d: 'way out' }
  },
  // the green sports car and the race car: engine behind the back wheels, like a Porsche 911
  rear: {
    name: 'Car', names: { push: 'engine', pass: 'drive shafts', roll: 'wheels' }, take: 'drive shafts', them: true,
    s: [
      null,
      { first: 'Pull the top off the real toy together. Wood inside! Then lift the hood of your own car, engine off and cold, and look in.', say: ['Open. Look inside!', 'The engine is at the back.', 'The engine makes it go.'], know: 'This one is laid out like an air-cooled Porsche 911: six cylinders lying flat, three on each side, behind the back wheels. The red fan blows air over them to keep them cool. At this age the peek is the fun, so do not push the explanation.' },
      { first: 'Stand three blocks in a row. Push the first and watch the last one move.', say: ['The engine turns the gears.', 'The shafts turn the wheels.', 'If we take the shafts out, will it go?'], know: 'Ask before you touch: a guess first makes the answer matter. The engine sits beside the wheels it drives, so each needs only a short shaft. For one turn of the wheels, a 1980s 911 engine turns about five times in third gear and twelve in first.' },
      null
    ]
  },
  boxer: {
    name: 'Flat six', names: {}, take: '',
    s: [null, null, null, { first: 'Sit facing each other, palms together. Push out together, pull in together.', say: ['In.', 'Squeeze.', 'Pop!', 'Out.'], know: 'These are two of the six cylinders, lying down and facing each other, as in a Porsche 911. Both pistons move out together and in together, but they take turns to pop: first the left, then the right. The words below follow the left one. Air comes in at the top and leaves at the bottom.' }],
    beats: ['Pop!', 'Out', 'In', 'Squeeze'], order: [2, 3, 0, 1],
    labels: { a: 'way in', b: 'piston', c: 'crank', d: 'way out' }
  },
  axle: {
    name: 'Back axle', names: {}, take: '',
    s: [null, null, null, { first: 'Hold hands and walk round a corner together. The one on the outside has to hurry.', say: ['One shaft turns two wheels.', 'Round the bend!', 'This wheel hurries. This one waits.'], know: 'The small gear turns the big one, and the big one carries the red gears round. On a straight road the red gears hardly move. In a bend they roll, so one wheel can go faster while both still get a push. The difference is shown larger than in a real turn.' }],
    beats: ['Straight', 'Round the bend'], order: [0, 1],
    labels: { a: 'from the engine', b: 'big gear', c: 'gears that share', d: 'wheel' }
  },
  steam: {
    name: 'Steam train', names: { push: 'fire and steam', pass: 'rod', roll: 'wheels' }, take: 'rod',
    s: [
      { first: 'Couple two wagons and pull. Turn one around and feel the magnets push away instead.', say: ['Click. Pull!', 'Choo choo.', 'Round go the wheels.'], know: 'Pushing, pulling and joining are plenty here. The puffs come exactly four to a wheel turn, as on a real two-cylinder engine.' },
      { first: 'Watch the kettle steam together from across the kitchen, well out of reach.', say: ['Hot fire.', 'Bubbly water.', 'Puff! It goes.'], know: 'Boiling water swells into far more steam than it had room for as water. That push is the engine. The orange stripes are tubes carrying hot gas from the fire through the water. A real boiler can have hundreds of them.' },
      { first: 'Put a finger near the rim of a wheel and push it round. Your finger is the rod.', say: ['Fire makes steam.', 'Steam pushes the rod.', 'The rod turns the wheels.'], know: 'The rods on the two sides are set a quarter turn apart, so when one is stuck at the end of its push the other is in the middle of its own.' },
      { first: 'Sit facing each other, hold hands and row: push, pull, push, pull.', say: ['Steam pushes this way.', 'Now it pushes back.', 'Chuff!'], know: 'The yellow valve slides across to let fresh steam in at one end and used steam out of the other. The used steam leaves up the chimney, and drags air through the fire as it goes.' }
    ], beats: ['Push', 'Push back'], order: [0, 1],
    labels: { a: 'steam comes in', b: 'piston', c: 'rod', d: 'wheel' }
  },
  diesel: {
    name: 'Diesel train', names: { push: 'engine', pass: 'wires', roll: 'wheels' }, take: 'wires',
    s: [
      { first: 'Roll the train through a tunnel made of your hand or a cushion. Where did it go?', say: ['Go, train.', 'In the tunnel. All gone!', 'Out it comes.'], know: 'The train rolls off one side of the screen and comes back on the other. Peekaboo, on rails.' },
      { first: 'Watch a GO train leave a station. The engine gets loud before the wheels move.', say: ['Rumble, rumble.', 'Big engine.', 'Here it goes.'], know: 'The same thing happens on the screen: the engine speeds up first and the train follows. This engine has twelve cylinders in a V, and every downward stroke pushes.' },
      { first: 'Turn a lamp on and off together. Something runs down the wire to the light.', say: ['The engine makes electricity.', 'It runs down the wires.', 'The motors turn the wheels.'], know: 'Nothing solid joins the engine to the wheels. Lift the wires out and the engine keeps running while the train stands still. This toy has a motor on each of its two axles. A GO Transit MP40 has four.' },
      { first: 'Crank a wind-up flashlight. Your hand turns, the light comes on.', say: ['Spin here makes electricity.', 'Electricity makes it spin there.', 'Two spinners, joined by wires.'], know: 'A generator and a motor are nearly the same machine used in opposite directions. GO Transit’s MP40 locomotives are diesel-electric too, at about 4,000 horsepower.' }
    ], beats: ['Spin makes electricity', 'Electricity makes spin'], order: [0, 1],
    labels: { a: 'generator', b: 'wires', c: 'motor', d: 'wheel' }
  }
};

/* Building it up: [name to say, what it does, more for the grown-up], in the order the pieces arrive */
WORDS.build = t => {
  const wood = ['The body goes on.', 'The outside keeps out the wind and the rain. Now it looks like your toy again.', 'The shape comes from the wooden toy, so everything inside had to fit under it. A real one is longer for its height.'];
  if (t.kind) {
    const low = t.kind === 'low' || t.kind === 'rear', rear = t.kind === 'rear', dig = t.kind === 'tractor';
    return [
      low ? ['The floor and the rails.', 'Everything else holds on to this. Feel under a table: the legs and the top are held together the same way.', 'Most cars have no separate frame. The floor, the sills beside the doors and the rails at each end are welded into one stiff shell, with a wall between the people and the engine.']
        : ['The frame.', 'Two long steel rails with bars across, like a ladder lying down. Everything else bolts to it.', 'Trucks are built this way because the frame can carry a heavy load, and different bodies can be bolted on top.'],
      ['Wheels, springs and brakes.', 'The springs squash when a wheel goes over a bump. The brakes squeeze a disc to stop it. The rods at the front turn the wheels left and right.', low ? 'Each wheel is held by two arms, one above the other, so it can go up and down without tipping over.' : 'The springs are flat strips of steel stacked up, called leaf springs. The axles hang underneath them.'],
      rear ? ['The engine.', 'It sits right at the back, behind the back wheels. Fuel burns inside it and pushes the pistons.', 'Six pistons lie flat, three on each side. A bar across the back holds the engine up on rubber blocks, so the shaking stays out of the cabin.']
        : ['The engine.', dig ? 'Fuel burns inside it and pushes four pistons down, one after another. The driver sits above and behind it.' : low ? 'It sits in the nose, ahead of the people. Fuel burns inside it and pushes four pistons down, one after another.' : 'It sits between the front wheels, under the cab. Fuel burns inside it and pushes four pistons down, one after another.', 'It stands on rubber blocks on the frame, so the shaking stays out of the cabin.'],
      ['The gearbox.', 'Small gears turn big gears, so the wheels turn slowly but push hard.', rear ? 'It bolts to the front of the engine, under the back of the cabin. The clutch is in the round part between them. See both in the small machines.' : 'It bolts to the back of the engine. The clutch is in the round housing between them. See both in the small machines.'],
      rear ? ['The shafts to the wheels.', 'Two short bars carry the turning from the gearbox out to the back wheels.', 'The joints at each end, under the rubber boots, let the wheels bounce while the shafts keep turning.']
        : ['The long shaft and the back axle.', 'The engine is at the front and the turning wheels are at the back, so a long bar runs between them.', low ? 'The shaft runs down the tunnel in the floor. At the back, a pair of gears turns the push through a corner and out to both wheels.' : 'The shaft runs between the frame rails. At the back, a pair of gears turns the push through a corner and out to both wheels.'],
      rear ? ['The fuel tank and the battery.', 'The engine is at the back, so they go in the front. A thin pipe brings the fuel along the floor.', 'That is why a car like this has its boot, a small one, under the front lid.']
        : ['Fuel, cooling and exhaust.', 'The tank holds the fuel. The radiator and the fan keep the engine cool. The long pipe carries the smoke out at the back.', dig ? 'The round tank hangs on the outside of the frame.' : low ? 'The fuel tank sits over the back axle, behind the seats.' : 'The round tank hangs on the outside of the frame. What the truck carries stands on top: water for a fire truck, or a winch and cable for a tow truck.'],
      dig ? ['A seat and the levers.', 'The driver sits up high to see the bucket. Levers and steel rams lift the arms.', 'The rams are filled with oil. A pump on the engine pushes the oil in, and the rod slides out.']
        : ['Seats, wheel and pedals.', low ? 'Two people sit low, between the front and back wheels, with their feet by the pedals.' : 'Two people sit up high, one on each side of the engine, with their feet by the front.', 'The steering wheel turns a long bar, which slides a rod left or right at the front wheels. The three pedals are the clutch, the brake and go.'],
      wood];
  }
  if (t.puffs && t.ratio === 1) return [
    ['The frame.', 'Two thick steel plates stand on edge from one end to the other. Everything else sits on them.', 'The slots in the plates hold the axles and let them ride up and down.'],
    ['Wheels and springs.', 'Each axle turns inside a brass block. A stack of flat springs presses down on the block.', 'The springs carry the whole weight of the engine and soften the bumps in the track.'],
    ['The boiler.', 'A big round kettle, full of water. Thin tubes run through the water from one end to the other.', 'It is bolted down at the chimney end only. The other end slides a little, because a hot boiler grows longer.'],
    ['The fire.', 'Coal burns on a grate in a steel box with water on every side and over the top.', 'The brick arch makes the flames take the long way round, so more of the coal burns.'],
    ['The steam pipe.', 'Steam gathers in the dome, runs down the pipe to the cylinders, and goes up the chimney when it is used.', 'Used steam pulls the smoke through the tubes as it rushes up the chimney. That is the chuff.'],
    ['Cylinders and rods.', 'Steam pushes a piston forward and back. The rods turn that into round and round.', 'There is a set on each side, a quarter turn apart, so at least one side can always push.'],
    ['The cab.', 'The driver and the fireman stand here, behind the hot end, with the coal within reach.', 'The big lever sets how much steam goes in. The glass tube shows how high the water is.'],
    ['The outside goes on.', 'Now it looks like your toy again.', 'The shape comes from the wooden toy. A real engine this size would have more wheels.']];
  return [
    ['The frame.', 'Two strong steel beams run the whole length, with a flat floor on top. The fuel tank hangs in the middle.', 'Everything heavy stands on this floor, and the couplers at each end pull through it.'],
    ['Wheels and springs.', 'Each axle turns inside a brass block. The coil springs above it carry the weight.', 'This toy has two axles. A real one has four or six, in two groups that can swivel in curves.'],
    ['The engine.', 'A big diesel engine at the back. Twelve pistons in two rows push one long shaft round.', 'The fans in the roof above it pull air through the radiators to keep it cool.'],
    ['The generator.', 'The engine spins it, and it makes electricity.', 'It is bolted straight to the end of the engine’s shaft. Nothing solid goes from here to the wheels.'],
    ['The motors.', 'One beside each axle, down between the wheels. Electricity makes them spin, and a small gear turns a big gear on the axle.', 'Each motor rests partly on the axle and partly on the frame, so its gear stays in step while the wheels bounce.'],
    ['The wires.', 'They carry the electricity from the generator, through the big switches in the cabinet, down to the motors.', 'The switches choose how much electricity goes to the motors and which way they turn.'],
    ['The cab.', 'The driver sits at the front with a throttle and a brake. A wall keeps the noise of the engine out.', 'The posts and rails round the outside hold up the walls and the roof.'],
    ['The outside goes on.', 'Now it looks like your toy again.', 'The shape comes from the wooden toy.']];
};

/* When Play is on: what happens, in order. Each step gives the words to say and what to point at.
   At the second stage the parts are not coloured and the wheels hide what is behind them, so some lines differ.
   part or at is the place on the toy; act is something the driver does; on is how many seconds the step lasts */
WORDS.show = (t, name, stage, out) => {
  const of = k => WORDS.small[k].at(t), kind = t.kind, rear = kind === 'rear', flat = kind === 'over' || kind === 'tractor';
  if (out) return [{ part: 'pass', on: 10, off: 1.5, say: ['The engine goes.', (w => `The ${w} ${/s$/.test(w) ? 'are' : 'is'} out. Will it go?`)(WORDS[rear ? 'rear' : name].take)], point: 'the wheels. They stay still, because nothing carries the push to them.' }];
  if (name === 'steam') return [
    { at: [-22, 52, 4], label: 'fire', on: 7, say: ['Hot fire.', 'Bubbly water.'], point: 'the orange fire, then the bubbles in the water beside it.' },
    { at: t.cyl, label: 'steam and piston', on: 8, say: ['Steam pushes.', 'This way, then back.'], point: 'the metal box at the front. Steam goes in and slides the piston along.' },
    { part: 'pass', on: 7, say: ['The rods push the wheels.'], point: `the long ${stage > 1 ? 'yellow ' : ''}rod. Follow it from the piston to the wheel.` },
    { part: 'roll', on: 8, say: ['Round go the wheels.', 'Chuff, chuff, chuff, chuff.'], point: 'a wheel. Count four puffs each time it goes round.' }];
  if (name === 'diesel') return [
    { part: 'push', on: 7, say: ['Rumble, rumble.', 'The big engine goes.'], point: 'the red engine at the back. It speeds up first.' },
    { at: t.gen, label: 'generator', on: 7, say: ['The engine spins this.', 'It makes electricity.'], point: 'the round part joined to the end of the engine.' },
    { part: 'pass', on: 7, say: ['Electricity runs along the wires.'], point: 'the bright dots. Follow them down to the wheels.' },
    { part: 'roll', on: 8, say: ['The motors spin.', 'Round go the wheels.'], point: stage > 1 ? 'the big gear beside a wheel. The motor turns it.' : 'the white dot on a wheel, and follow it round.' }];
  const L = [
    { part: 'push', on: 7, say: rear ? ['The engine goes.', 'In and out, in and out.'] : ['The engine goes.', 'Up and down, up and down.'], point: rear ? 'the red engine at the back. The pistons lie flat and slide in and out.' : 'the red engine. The pistons go up and down, one after another.' },
    ...(stage > 1 ? [{ part: 'pass', on: 7, say: rear ? ['The shafts go round.', 'They turn the wheels.'] : ['The long shaft goes round.', 'It turns the back wheels.'], point: rear ? 'the short yellow shafts, one to each back wheel.' : 'the yellow shaft. Follow it from the engine to the back wheels.' }] : []),
    { part: 'roll', on: 6, say: ['Round and round.', 'The wheels go round.'], point: 'the red dot on a wheel, and follow it round.' },
    { act: 'steer', at: of('steering'), label: 'steering', say: ['Turn the steering wheel.', 'The front wheels turn too.'], point: 'the steering wheel, then the front wheels.' },
    { act: 'bump', at: of('spring'), label: 'spring', say: ['Here comes a bump.', 'Bump, bump!'], point: flat ? 'the flat blue springs. They bend when the wheels go up.' : 'the blue spring by a wheel. It squashes when the wheel goes up.' },
    { act: 'brake', at: of('brake'), label: 'brake', say: ['Press the brake.', 'Slow, slow, stop.'], point: stage > 1 ? 'the disc behind a wheel. The red part pinches it.' : 'a wheel. It slows down, then it stops.' },
    { act: 'gear', at: of('gearbox'), label: 'gearbox', say: ['Change gear.', 'Now the wheels go faster.'], point: stage > 1 ? 'the gearbox. A different pair of gears turns yellow.' : 'the gearbox, then a wheel. It goes round faster.' }];
  if (t.work) L.push(kind === 'tractor' ? { act: 'work', say: ['Up goes the bucket.', 'Down it comes.'], point: 'the shiny rods. They slide out and push the arms up.' } : { act: 'work', say: ['Down goes the hook.', 'And up again.'], point: 'the drum. It lets the cable out, then winds it in.' });
  return L;
};
// the first stage and the big cutaways have fewer steps
WORDS.first = { car: 'a wheel, and follow the dot round.', steam: 'the wheels, then the puffs.', diesel: 'the wheels, then the place where it will come back.' };
WORDS.cut = {
  car: [{ on: 20, point: 'the piston. Down, up, down, up. The word at the bottom changes with it.' }],
  vee: [{ on: 20, point: 'the piston on the left. Then the one on the right, popping just after it.' }],
  boxer: [{ on: 20, point: 'the piston on the left. The word at the bottom changes with it.' }],
  axle: [{ on: 9, bend: 0, say: ['Straight on.', 'Both wheels turn the same.'], point: 'one wheel, then the other. They keep together.' }, { on: 10, bend: 1, say: ['Round the bend!', 'This wheel hurries. This one waits.'], point: 'the red gears in the middle. Now they roll.' }],
  steam: [{ on: 20, point: 'the piston, then the yellow valve that slides to let the steam in.' }],
  diesel: [{ on: 20, point: 'the bright dots in the wires. Follow them from one spinner to the other.' }]
};

/* Small machines. say has one set of lines for each choice, and so has point, for when Play is on; hand is what to do when turning it yourself; at() gives the place in the car, for the shape in use */
{ const top = t => t.kind === 'rear' ? [-68, 41, 14] : [34, 66, 6], box = t => t.kind === 'rear' ? [-26, 32, 5] : [-2, 34, 6];
WORDS.parts = { name: 'Small machines', first: '', s: [] };
WORDS.small = {
  wheel: { name: 'Wheel', first: 'Push a wooden block along the carpet. Then push the toy car. Which one is easier?', say: [['Round and round.', 'Wheels make it easy.'], ['Push, push!', 'No wheels. It drags.']], hand: 'Spin a wheel round and round with a finger, and the car rolls along.', mine: 'Turn', point: ['the wheels, then the spring, which hardly stretches.', 'the wood rubbing on the ground, then the spring. It stretches a lot.'], know: 'A wheel rolls instead of rubbing. The spring shows how hard the push has to be. Let go and the one with wheels keeps rolling, while the block stops at once. A one-year-old can play this with the real toy.', at: t => [t.view.az[1] < 0 ? -49.5 : 39.5, 26, 49], where: () => 'There are four, one at each corner.' },
  ramp: { name: 'Ramp', first: 'Lean a board or a big book on the couch. Let the car roll down, then push it back up.', say: [['Up, up, up.', 'A long, easy way.'], ['Steep! Pull hard.', 'A short, hard way.']], hand: 'Wind the red handle round with a finger. Then try the steep one.', mine: 'Turn', point: ['the car, and follow it up the long slope.', 'the rope. It pulls much harder here.'], know: 'Both ramps are the same height. The gentle one needs less than half the pull, but the way up is more than twice as long. A screw is a ramp wrapped round a pole, and a cam is a ramp bent into a ring.', at: top, where: () => 'The engine is full of them. Each cam is a ramp bent into a ring, and it pushes a valve open.' },
  lever: { name: 'Lever', first: 'Lay a ruler across a marker and put a small toy on one end. Press the other end. Then move the marker and press again.', say: [['Press down. Up it goes!', 'Easy.'], ['Press down. Up it goes.', 'A bit harder.'], ['Push, push!', 'Too hard. Move the pivot.']], hand: 'Push the red knob down with a finger, then let go.', mine: 'Push', point: ['the red knob, then the pivot in the middle, then the load.', 'the red knob, then the load. Both move about as far.', 'the pivot, right beside the hand. The load is too heavy from here.'], know: 'The nearer the pivot is to the load, the easier the push, and the further your hand has to move. With the pivot near the load, this push is about a fifth of the weight.', at: t => t.kind === 'rear' ? [33, 32, -15] : t.kind === 'low' ? [-9, 66, 0] : t.kind === 'over' ? [18, 74, -8] : [24, 78, 11], where: t => t.kind === 'tractor' ? 'The handles beside the seat are levers.' : t.kind === 'rear' ? 'The three pedals are levers. So is the gear stick.' : 'The gear stick is a lever. So are the three pedals.' },
  pulley: { name: 'Pulley', first: 'Tie a string to a small bag, run it over a chair back and pull down to lift the bag. Put the string away when you finish.', say: [['Pull down.', 'The load goes up.'], ['Two wheels.', 'Easy pull, more rope.']], hand: 'Pull the red ring down with a finger, then let go.', mine: 'Pull', point: ['the red ring going down, then the load going up.', 'the second wheel. It rides up with the load.'], know: 'One wheel only changes the direction of the pull. When a second wheel rides on the load, two ropes share the weight, so the pull is half as hard and the rope comes in twice as far. A tow truck’s hook can be rigged this way.', at: t => t.kind === 'rear' ? [-79, 48, 6] : [62, 38, 8], where: t => t.kind === 'rear' ? 'The red fan at the back turns on a pulley, with a belt from the engine.' : 'At the front of the engine, a belt runs round pulleys.' },
  screw: { name: 'Screw', first: 'Twist the lid off a jar together, slowly. Round and round, and up it comes.', say: [['Turn, turn, turn.', 'Up goes the car.'], ['Turn it back.', 'Down, down, down.']], hand: 'Wind the red handle round with a finger. The other way brings the car back down.', mine: 'Turn', point: ['the long screw turning, then the car going up.', 'the screw turning the other way, then the car coming down.'], know: 'A screw is a ramp wrapped round a pole. Many turns of the handle move it a little way, with a lot of force, so one person can lift the end of a car. This is a scissor jack, the kind kept with a spare tire.', at: t => [t.view.az[1] < 0 ? -49.5 : 39.5, 26, 49], where: () => 'Bolts are screws. In a real car they hold the wheels on, and they hold the engine together.' },
  gears: { name: 'Gears', first: 'Turn a hand whisk slowly and count. One turn of the handle, how many turns of the whisk?', say: [['Little gear, lots of turns.', 'Big gear, one slow turn.', 'Slow and strong.'], ['Big gear turns once.', 'Little gear whizzes round.', 'Fast, but not so strong.'], ['One this way, one that way.', 'The last one goes like the first.']], hand: 'Put a finger on any gear and go round.', mine: 'Turn', point: ['the dot on the little gear. Count how often it comes round.', 'the big gear, then the little one racing.', 'each gear in turn. This way, that way, this way.'], know: 'The small gear has 12 teeth and the big one has 36. Three turns of the small one make one turn of the big one, with three times the turning force. Two gears that touch always turn opposite ways, so one more in the middle puts the direction back. That is how a car goes in reverse.', at: box, where: () => 'They fill the gearbox. There is another pair between the back wheels.' },
  gearbox: { name: 'Gearbox', first: 'Turn a bicycle’s pedals by hand and change gear, or listen to the car as it speeds up.', say: [['Turn, turn, turn.', 'The wheel goes round once.', 'Slow and strong.'], ['Nothing is joined.', 'The handle turns. The wheel does not.'], ['Turn once.', 'The wheel goes round once.', 'Fast!']], hand: 'Turn the red handle with a finger, and slide the red knob to change gear. The wheel turns by hand too.', mine: 'Turn', point: ['the two yellow gears, then the red collar that locks the big one.', 'the red collar. It touches neither side, so nothing carries the push.', 'the red collar. It has moved across, and the other two gears are yellow.'], know: 'Both pairs of gears touch all the time, but the two on the top shaft spin loosely on it. The red collar turns with that shaft. Slide it along and its teeth drop between the teeth on the side of one gear, which locks that gear to the shaft. The pair that carries the push turns yellow. In slow, the handle turns three times for each turn of the wheel. In fast, once. A real car has five or six pairs, and small brakes that match their speeds before the teeth meet.', at: box, where: t => t.kind === 'rear' ? 'It sits just ahead of the engine, under the back of the cabin.' : 'It sits just behind the engine.' },
  clutch: { name: 'Clutch', first: 'Press your palm flat against your child’s palm and turn your hand. Together, both hands turn. Apart, only yours does.', say: [['Squeezed together.', 'The engine turns the wheel.'], ['Push the pedal. Apart!', 'The engine spins. The wheel slows down.']], hand: 'Turn the engine with a finger, then press the pedal and turn it again.', mine: 'Turn', point: ['the yellow disc, squeezed between two red plates.', 'the gap on each side of the pale disc.'], know: 'The disc in the middle sits between two red plates that turn with the engine. The blue springs squeeze it, so it turns too, and it is yellow while it carries the push. The pedal presses on the middle of the springs, their outer ends pull one plate back, and the disc is let go. That gives the driver a moment to change gear without stopping the engine. The gap is drawn much wider than a real one, which is thinner than a fingernail. A car with an automatic gearbox has no clutch pedal.', at: t => t.kind === 'rear' ? [-50, 40, 6] : [18, 32, 8], where: () => 'It is inside the round housing between the engine and the gearbox.' },
  brake: { name: 'Brake', first: 'Spin a wheel on the toy, then pinch it gently between a finger and thumb.', say: [['Round it goes.', 'Shall we stop it?'], ['Squeeze!', 'Slow, slow, stop.']], hand: 'Spin the wheel with a finger, let go, then press the pedal.', mine: 'Turn', point: ['the space between the pads and the disc.', 'the pedal, then the oil moving along the hose, then the pads.'], know: 'The pedal pushes a small piston, which pushes oil along a hose to a bigger piston at the wheel. The bigger piston moves less and pushes harder, so two pads pinch the disc. The pads are drawn further from the disc than real ones. Rubbing makes the disc warm, so it turns orange here.', at: t => t.kind === 'rear' || t.kind === 'low' ? [32, 27, 27] : [28, 27, 27], where: () => 'There is one behind every wheel.' },
  steering: { name: 'Steering', first: 'Stand well to the side of a parked car and watch the front tires while another grown-up turns the steering wheel.', say: [['Turn left.', 'Both wheels turn left.'], ['Straight ahead.', 'Both wheels point forward.'], ['Turn right.', 'Both wheels turn right.']], hand: 'Turn the red wheel with a finger, one way and then the other.', mine: 'Turn', point: ['the toothed bar. It slides over, and both wheels turn.', 'both wheels, side by side.', 'the inside wheel. It turns a little more.'], know: 'You are looking forward, from the driver’s seat. A small gear on the end of the steering shaft slides a toothed bar, and the bar moves the wheels. The wheel on the inside of a bend turns a little more, because it follows a smaller circle.', at: t => t.kind === 'rear' ? [30, 26, 12] : [59, 24, 12], where: () => 'The toothed bar lies across the car, between the front wheels.' },
  spring: { name: 'Spring', first: 'Bounce on the bed, holding both hands. Then try it on the floor. The bed has springs. The floor does not.', say: [['Bump! The wheel goes up.', 'The car stays nearly still.'], ['Boing, boing, boing.', 'It keeps on bouncing.'], ['Bang! Bang!', 'The whole car jumps.']], hand: 'Roll the wheel along with a finger, or press down on the car and let go.', mine: 'Turn', point: ['the wheel going up, then the car staying nearly still.', 'the blue spring. It goes on squashing and stretching.', 'the whole car. It jumps as much as the wheel does.'], know: 'The spring lets the wheel climb the bump without throwing the whole car up. The damper, a tube full of oil, stops the bouncing. The red dots draw the path the car took.', at: t => t.kind === 'rear' || t.kind === 'low' ? [39.5, 46, 24] : [39.5, 33, 23], where: t => t.kind === 'rear' || t.kind === 'low' ? 'There is one beside each wheel, with its damper inside it.' : 'Trucks use flat springs, stacked up, one above each end of the axles. The brakes are left out here so you can see them bend.' },
  cam: { name: 'Cam', first: 'Roll your closed fist under your child’s flat hand. Can they feel the bump come round?', say: [['Round comes the bump.', 'Push! Open.', 'And closed again.'], ['Round and round.', 'No bump, so nothing moves.']], hand: 'Turn the red handle with a finger, slowly, and stop when the valve is open.', mine: 'Turn', point: ['the bump. When it comes round to the bottom, the valve opens.', 'the round one. It never pushes, so the valve stays shut.'], know: 'Each time the bump comes round it pushes the valve open, and the spring closes it again. This is how an engine breathes. In a car engine the cams make one turn for every two turns of the crank.', at: top, where: t => t.kind === 'rear' ? 'They are at the outer end of each row of cylinders.' : 'They are in the top of the engine, one for every valve.' }
}; }
