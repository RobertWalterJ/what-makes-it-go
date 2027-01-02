/* The real machines behind the toys: photographs, recordings, numbers and links.
   Pictures and sounds are stored in media/, each with its maker and licence. Links open other sites. */
const NPS = 'https://www.nps.gov/media/video/view.htm?id=', STEAM_V = NPS + 'EE5457B1-DC6A-44C3-9EC0-3C416C15AB8D', DIESEL_V = NPS + '4A2BB398-E419-4770-9A24-1D2AD92E36B3', PARK = 'National Park Service, Steamtown National Historic Site', PD = 'US public domain', CMN = 'https://commons.wikimedia.org/wiki/File:';
const HAVE = ['axle.jpg', 'diesel-514.jpg', 'diesel-axle.jpg', 'diesel-engine.jpg', 'diesel-truck.jpg', 'horn.mp3', 'steam-26.jpg', 'steam-26.mp3', 'steam-boiler.jpg', 'steam-cylinder.jpg', 'steam-firebox.jpg', 'steam-smokebox.jpg'];   // files that are stored in media/. A picture or sound not listed here is offered as a link instead
const REAL = {
  rear: {
    name: 'A real Porsche 911', intro: 'IKEA does not say what the green car is. We gave it the insides of an air-cooled 911, because it looks like one.',
    photos: [
      { src: '911-1971.jpg', alt: 'Engine bay of a 1971 Porsche 911 with the cooling fan in its round shroud', say: 'A 1971 engine, seen from behind with the lid up. The big round thing is the fan that blows air over the cylinders.', by: 'Wikisympathisant', licence: 'CC BY-SA 4.0', url: CMN + '2022_Porsche-911-1971_engine_RetroClassics.jpg' },
      { src: '911-1973.jpg', alt: 'Six-cylinder engine in the back of a 1973 Porsche 911 T', say: 'A 1973 911 T. The cylinders are hidden low down on each side.', by: 'Thilo Parg', licence: 'CC BY-SA 3.0', url: CMN + '1973_Porsche_911_T_Coup%C3%A9_Motor_911-57.jpg' }
    ],
    sounds: [{ src: '911.mp3', say: 'A newer 911, the GT3 RS. Still six cylinders lying flat, but cooled by water.', by: 'Supercars67, shortened', licence: 'CC BY 3.0', url: CMN + 'Porsche_911_GT3_RS_-_engine_and_exhaust_sound_(YouTube_1t2wz1iLHJ4).opus' }],
    facts: [['Where the engine sits', 'Behind the back wheels'], ['Cylinders', 'Six, lying flat, three on each side'], ['Each cylinder', '95 mm across, 74.4 mm of travel (Carrera 3.2)'], ['Cooling', 'Air, from a fan driven by a belt'], ['Engine turns for one wheel turn', 'About 12 in first gear, 5 in third']],
    links: [['How Porsche’s air-cooled flat six thrived', 'https://hagerty.com/media/?p=6803', 'Article, Hagerty.'], ['Hans Mezger, who designed the engine', 'https://newsroom.porsche.com/en/2020/history/porsche-911-hans-mezger-creative-spirit-18921.html', 'Article, Porsche.'], ['Around the Corner', 'https://archive.org/details/Aroundth1937', 'Film, 1937, 9 minutes. How one shaft drives two wheels round a bend.'], ['Spinning Levers', 'https://archive.org/details/0762_Spinning_Levers_04_45_20_00', 'Film, 1936, 10 minutes. How a gearbox works.']],
    model: 'True to the real one: the layout, the shape of the cylinders and rods, the order they fire in, the tooth counts in the gearbox. Made simpler: the engine is shown sawn level so you can look down into it, and parts such as the oil system are left out.'
  },
  police: {
    name: 'A real police car', intro: 'The police car has a V6: six cylinders in two rows of three that lean apart over one crank. Most new police cars in North America have one. The gearbox, shaft and back axle are the same as in the trucks.',
    photos: [
      { src: 'gearbox.jpg', alt: 'An engine and gearbox cut open in a museum', say: 'An engine and its gearbox, cut open at the James Hall Museum of Transport in Johannesburg.', by: 'NJR ZA', licence: 'CC BY-SA 3.0', url: CMN + 'Engine_and_Gearbox_cutaway-001.jpg' },
      { src: 'axle.jpg', alt: 'A rear axle opened up to show a large bevel gear and a small one', say: 'Inside a real back axle: the small gear turns the big one.', by: 'Norbert Schnitzler', licence: 'CC BY-SA 2.0', url: CMN + '2010_09_27_Hannover_161606_(8600786806).jpg' }
    ],
    sounds: [],
    facts: [['Cylinders', 'Six, in a V, 60 degrees apart'], ['Each cylinder', '92.5 mm across, 86.7 mm of travel'], ['They pop in this order', '1, 4, 2, 5, 3, 6'], ['Between pops', 'A third of a turn'], ['Older police cars', 'Often a V8']],
    links: [['Most police cars do not have a V8 any more', 'https://www.jalopnik.com/2285367/most-common-police-car-engine-v6-not-v8/', 'Article, Jalopnik.'], ['Ford police vehicles', 'https://ford.com/police-vehicles/features/performance', 'The engines on offer, Ford.'], ['The 3.5 litre V6', 'https://en.wikipedia.org/wiki/Ford_Cyclone_engine', 'Article, Wikipedia. The engine the sizes come from.'], ['Around the Corner', 'https://archive.org/details/Aroundth1937', 'Film, 1937, 9 minutes. How one shaft drives two wheels round a bend.'], ['Spinning Levers', 'https://archive.org/details/0762_Spinning_Levers_04_45_20_00', 'Film, 1936, 10 minutes. How a gearbox works.']],
    model: 'True to the real one: the angle of the V, the bore and travel, the order the cylinders fire in, a crank pin for every rod. Made simpler: one row is sawn open and the other keeps its covers, and it drives the back wheels, where many police cars drive all four.'
  },
  car: {
    name: 'A real car, engine in front', intro: 'The fire truck, tow truck and digger all share one set of insides, taken from a Mazda MX-5: a small car with its engine in front and driven wheels at the back.',
    photos: [
      { src: 'four.jpg', alt: 'A Nissan four-cylinder engine cut open to show its pistons', say: 'A real four-cylinder engine, a Nissan L18, cut open for a display.', by: 'NJM2010', licence: 'CC0', url: CMN + 'Nissan_L18_cutaway_motor.jpg' },
      { src: 'gearbox.jpg', alt: 'An engine and gearbox cut open in a museum', say: 'An engine and its gearbox, cut open at the James Hall Museum of Transport in Johannesburg.', by: 'NJR ZA', licence: 'CC BY-SA 3.0', url: CMN + 'Engine_and_Gearbox_cutaway-001.jpg' },
      { src: 'axle.jpg', alt: 'A rear axle opened up to show a large bevel gear and a small one', say: 'Inside a real back axle: the small gear turns the big one.', by: 'Norbert Schnitzler', licence: 'CC BY-SA 2.0', url: CMN + '2010_09_27_Hannover_161606_(8600786806).jpg' }
    ],
    sounds: [],
    facts: [['Cylinders', 'Four in a line'], ['Each cylinder', '83.5 mm across, 91.2 mm of travel'], ['Third gear', '2.035 turns in for 1 out'], ['Back axle', '2.866 turns in for 1 out'], ['Engine turns for one wheel turn', 'About 15 in first gear, 6 in third']],
    links: [['Around the Corner', 'https://archive.org/details/Aroundth1937', 'Film, 1937, 9 minutes. How one shaft drives two wheels round a bend. Still one of the clearest.'], ['Spinning Levers', 'https://archive.org/details/0762_Spinning_Levers_04_45_20_00', 'Film, 1936, 10 minutes. How a gearbox works.'], ['Down the Gasoline Trail', 'https://archive.org/details/DowntheG1935', 'Cartoon, 1935, 8 minutes. A drop of fuel goes through a car.'], ['Mazda MX-5 engine figures', 'https://owners-manual.mazda.com/gen/en/mx-5/mx-5_8fl9ee16j/contents/10020100.html', 'Owner’s manual, Mazda.']],
    model: 'True to the real one: the layout, the shape of the cylinders and rods, and the gears, which come out within half a per cent of the real ratios. Real fire trucks and diggers have bigger diesel engines, and a real loader carries its engine at the back.'
  },
  steam: {
    name: 'A real steam engine', intro: 'At Steamtown in Scranton, Pennsylvania, one engine has been sawn open so people can see inside. We copied its colours: red where it is cut, orange where fire goes, teal round the water.',
    photos: [
      { src: 'steam-26.jpg', alt: 'Steam locomotive No. 26 pulling a train', say: 'No. 26 at work. The recording below is of this engine.' }, { src: 'steam-firebox.jpg', alt: 'The firebox of a sectioned locomotive', say: 'The firebox. The short bars around it stop the water pressing it flat.' }, { src: 'steam-boiler.jpg', alt: 'The tubes, water level and steam pipe of a sectioned boiler', say: 'The boiler. Hot gas goes through the tubes, and the water sits round them.' }, { src: 'steam-smokebox.jpg', alt: 'The smokebox of a sectioned locomotive', say: 'The front end. Used steam shoots up the bell and pulls the smoke out with it.' }, { src: 'steam-cylinder.jpg', alt: 'A sectioned slide valve above a cylinder', say: 'The valve that sends steam to one side of the piston, then the other.' }
    ].map(p => ({ ...p, by: PARK, licence: PD, url: STEAM_V })),
    sounds: [{ src: 'steam-26.mp3', say: 'No. 26 going by, with its bell.', by: PARK, licence: PD, url: STEAM_V }],
    facts: [['Fire tubes', '330 in the engine in the film'], ['Steam pressure', 'About 180 pounds on every square inch'], ['Puffs for one wheel turn', 'Four'], ['Steam pushes', 'Both ways, one side of the piston and then the other']],
    links: [['How Does It Work: Steam Engines', STEAM_V, 'Film, 5 minutes. A ranger walks along the sawn-open engine. Start here.'], ['Cab tour, Nickel Plate Road No. 759', NPS + 'D144299C-E502-4EC8-9DB6-C48C26FE4CB4', 'Film, 7 minutes.'], ['Cab tour, Big Boy No. 4012', NPS + '79CA5161-C42C-440E-84DB-D83D4BF2ED02', 'Film, 4 minutes. One of the largest ever built.'], ['All of Steamtown’s films', 'https://www.nps.gov/stea/learn/photosmultimedia/videos.htm', 'National Park Service.']],
    model: 'True to the real one: water always covers the top of the firebox, the valve lets steam in behind the moving piston, and the rods on the two sides are a quarter turn apart. Made simpler: four rows of tubes instead of hundreds, and the cylinder is opened at the side.'
  },
  diesel: {
    name: 'A real diesel-electric', intro: 'The pictures are from Steamtown, where No. 514 shows what is under the hood. GO Transit’s MP40 engines work the same way, except that their generator makes AC and one-way gates turn it into DC.',
    photos: [
      { src: 'diesel-514.jpg', alt: 'Diesel locomotive No. 514 with a passenger train', say: 'No. 514, a GP9.' }, { src: 'diesel-engine.jpg', alt: 'A V16 locomotive diesel engine', say: 'A locomotive engine on its own. The round covers come off so people can reach inside. Look for them on the model.' }, { src: 'diesel-truck.jpg', alt: 'Two wheel sets with electric motors and cables between them', say: 'Wheels with their motors. The black cables are the only link to the engine.' }, { src: 'diesel-axle.jpg', alt: 'A locomotive axle with a large gear beside one wheel', say: 'The big gear on the axle. The motor’s small gear turns it.' }
    ].map(p => ({ ...p, by: PARK, licence: PD, url: DIESEL_V })).concat([{ src: 'go.jpg', alt: 'A GO Transit MP40 locomotive at Oshawa', say: 'GO Transit No. 602, an MP40, at Oshawa.', by: 'Gisuck', licence: 'CC BY 3.0', url: CMN + 'GO_Transit_MP40-3C_602_Oshawa_Turnaround_Rushhour.JPG' }]),
    sounds: [{ src: 'horn.mp3', say: 'A K5LA, a five-note train horn. It is loud, so turn it down first.', by: 'HarveyHenkelmann, shortened', licence: 'CC0', url: CMN + 'AirChime_K5LA.ogg' }],
    facts: [['No. 514', '16 cylinders, 1,750 horsepower'], ['GO Transit MP40', '16 cylinders, 4,000 horsepower'], ['Motors', 'Four, one on each axle, in both'], ['Generator in No. 514', 'Up to 600 volts'], ['Gears at the wheels', '57 teeth and 20 on the MP40, by one account']],
    links: [['How Does It Work? Diesel-Electric Engines', DIESEL_V, 'Film, 6 minutes. A ranger opens up No. 514. Start here.'], ['Diesel Story', 'https://archive.org/details/diesel_story', 'Film, 1952, 20 minutes.'], ['GO Transit’s MP40 engines', 'https://transittoronto.ca/regional/2512.shtml', 'Article, Transit Toronto.']],
    model: 'True to the real one: the V-shaped engine that pushes on every down stroke, the generator on the same shaft, and motors geared straight to the axles. Made simpler: twelve cylinders instead of sixteen and two powered axles instead of four, because the toy has two.'
  }
};
for (const r of Object.values(REAL)) for (const q of [...r.photos, ...r.sounds]) if (!HAVE.includes(q.src)) q.src = null;

/* More about the small machines, on other sites: [title, address, what it is]. */
const YT = 'https://www.youtube.com/watch?v=', PHET = 'https://phet.colorado.edu/en/simulations/'; REAL.small = {
  grip: [['Friction for kids', YT + 'qux5wMu9mqI', 'video']],
  blocks: [['Balancing Act', PHET + 'balancing-act', 'PhET, something to try'], ['Where the balance point is', YT + 'CZsZz24QwNM', 'video']],
  frame: [['Strong structures with triangles', 'https://www.pbs.org/video/strong-structures-triangles-qqlgej', 'PBS Design Squad, video'], ['Craft sticks: which shape is strongest?', 'https://www.sciencebuddies.org/stem-activities/popsicle-stick-trusses-what-shape-is-strongest', 'Science Buddies, something to build']],
  bridge: [['Squashing and stretching in an arch bridge', 'https://www.pbs.org/wgbh/buildingbig/bridge/arch_forces.html', 'PBS Building Big'], ['Rectangles, arches and triangles', 'https://www.pbs.org/wgbh/buildingbig/lab/shapes_text.html', 'PBS Building Big'], ['Triangles and trusses', 'https://www.teachengineering.org/lessons/view/cub_trusses_lesson01', 'TeachEngineering']],
  spring: [['Over the Waves, a film from 1938', 'https://archive.org/details/OvertheW1938', 'car springs and why they need help, 9 minutes'], ['Oil going through the piston', YT + '97qYsy9kkhY', 'animation'], ['How a car stops bouncing', 'https://www.youtube.com/shorts/pD-R3N_CJGU', 'short video']],
  warm: [['How heat travels through things', YT + 'w_IbPRNZ6ho', 'video'], ['Heat, for older children', YT + 'RnvaaQbyNeA', 'video']],
  cooling: [['The cooling system of an engine', YT + 'sRHDsEyEQ2M', 'saVRee, animation'], ['The thermostat opening', YT + 'aOXz5hlKO9s', 'animation'], ['How the cooling system works', 'https://www.howacarworks.com/basics/how-the-cooling-system-works', 'How a Car Works'], ['The Model T, with no pump', 'https://fordmodelt.net/model-t-cooling.htm', 'fordmodelt.net']],
  diesel: [['Gasoline and diesel side by side', YT + 'bZUoLo5t7kg', 'video'], ['How diesel cars work', 'https://afdc.energy.gov/vehicles/how-do-diesel-cars-work', 'US Department of Energy']],
  light: [['Build a circuit', PHET + 'circuit-construction-kit-dc', 'PhET, something to try']],
  motor: [['How an electric motor works', YT + 'CWulQ1ZSE3c', 'Jared Owen, animation'], ['A motor with its brushes and split ring', 'https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/dc-motor/', 'MagLab, something to try']],
  generator: [['Magnets and coils', PHET + 'faradays-electromagnetic-lab', 'PhET, something to try'], ['How water makes electricity', 'https://www.energy.gov/node/714646', 'US Department of Energy, video']],
  station: [['How a generating station works', 'https://hydroquebec.com/a/how-generating-station-works/', 'Hydro-Québec'], ['The turbine and the magnets above it', 'https://hydroquebec.com/learning/hydroelectricite/turbine-alternateur.html', 'Hydro-Québec'], ['How hydro works', 'https://www.opg.com/news-resources/education/knowledge-is-power/hydro-how-it-works/', 'Ontario Power Generation']],
  acdc: [['Turn a magnet with a crank, as AC and as DC', 'https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/pixii-machine/', 'MagLab, something to try'], ['The difference between AC and DC', 'https://www.pbs.org/wgbh/americanexperience/features/light-acdc/', 'PBS'], ['What is inside a battery', 'https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/simple-electrical-cell/', 'MagLab, something to try']],
  acmotor: [['How an AC motor works, and what Tesla changed', 'https://www.pbs.org/tesla/ins/lab_acmotor.html', 'PBS'], ['A magnet stirring up electricity in a metal disk', 'https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/foucault-s-disk/', 'MagLab, something to try. Here it is used as a brake']]
};
