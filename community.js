// Each row describes a fictional local profile, one post and a photo number.
// Photo 0 means a text-only post. IDs for these people are assigned by SQLite.
const creators = [
  ['Anaya Mehta','anaya.travels','Weekend train rides and very early alarms. Mumbai.',5,
    'The lake was still for about two minutes. Worth every step of that sunrise hike. #Travel #Mountains #Photography #AlpineLakes #Wanderlust'],
  ['Yash Bhat','yashframes','Shooting the coast on an old 35 mm camera.',6,
    'One last swim before the train home. Goa, I miss you already. #Goa #Sunset #BeachLife #Travel #GoldenHour'],
  ['Zuri Okafor','zuri.street','I walk until I find a corner worth a photo.',7,
    'Went out for a coffee and ended up shooting reflections for an hour. #Tokyo #StreetPhotography #RainyNights #Photography'],
  ['Nikhil Rao','nik.onair','Maps on my walls, carry-on bag by the door.',8,
    'I counted seventeen balloons before I lost track. Who else has Cappadocia on their list? #Cappadocia #Travel #Sunrise #Balloons'],
  ['Pihu Arora','pihuroads','Road trips, campfire stories and a well-worn atlas.',9,
    'The last bend before the snow line was my favourite part of the drive. #RoadTrip #Himalayas #Travel #Adventure'],
  ['Rohit Jain','rohitbrews','Learning latte art one cup at a time.',10,
    'My first heart that actually looks like one. The trick was getting the pitcher closer to the cup. #Coffee #LatteArt #CafeDiaries #Foodie'],
  ['Anjali Nair','anjali.city','Architect by day, rooftop photographer by sunset.',11,
    'Three colours in the sky before the office lights came on. #Mumbai #Cityscape #Photography #Sunset #India'],
  ['Jas Gill','jasandpaws','Rescue dog volunteer. My shoes are always muddy.',12,
    'Mango found a patch of grass taller than his ears. Walk officially over. #Dogs #GoldenRetriever #PetLife #Outdoors'],
  ['Mina Wu','minabysea','Small waves and big breakfasts.',13,
    'The beach was empty until the wind picked up. First ride of the season! #Surfing #BeachLife #Ocean #Travel'],
  ['Kunal Soni','kunalplays','Indie games and mechanical keyboards.',14,
    'Swapped the overhead light for two small lamps behind the monitor. What colour should I try next? #Gaming #DeskSetup #PCGaming #Tech'],
  ['Alia Seth','aliabites','Street food notes and family recipes.',15,
    'Momos straight out of the steamer. The red chutney has a serious kick. #Momos #StreetFood #FoodPhotography #Foodie'],
  ['Rishi Bose','rishi.roams','Walking through old cities with a camera.',16,
    'Jaipur before the shops open has a completely different rhythm. #Jaipur #Rajasthan #Architecture #Travel #India'],
  ['Ayla Khan','ayla.birds','I keep binoculars in my everyday bag.',17,
    'Forty quiet minutes by the pond and then a flash of blue. #Birding #Kingfisher #Wildlife #Nature #Photography'],
  ['Leo Mensah','leo.makes','Sunday pottery club and lots of glaze tests.',18,
    'Five small bowls came out of the kiln today. I like the uneven edges best. #Ceramics #Pottery #Handmade #Art'],
  ['Freya Bell','freyaruns','Running trails and finding the best local bakeries.',19,
    'My favourite 5K has no finish line, just a bend in the trail and a view. #Running #TrailRunning #Fitness #Nature'],
  ['Vinay Roy','vinay.lines','Building facades and graphic shapes.',20,
    'I walked round the building twice to line these edges up. #Architecture #Minimalism #Design #Photography'],
  ['Neha Pillai','neha.notes','Stories from the backwaters of Kerala.',21,
    'Only the sound of an oar and a few early birds. #Kerala #Backwaters #SlowTravel #Travel #India'],
  ['Siddharth Joshi','sidgardens','Balcony gardener and occasional cyclist.',22,
    'The first bloom was a week ago. Look at the whole field now. #Sunflowers #Gardening #Flowers #Nature'],
  ['Ira Bhatt','irachords','Acoustic covers and new chord shapes.',23,
    'Changed the strings and fell in love with this guitar all over again. #Guitar #Acoustic #Music #Practice'],
  ['Haru Mori','harubakes','A pastry notebook dusted with flour.',24,
    'Dark chocolate, strawberries and one very happy birthday table. #Baking #Chocolate #Dessert #Foodie'],
  ['Meera Patil','meeramiles','Always looking for a good mountain pass.',25,
    'The road through Ladakh changes colour with every cloud. #Ladakh #RoadTrip #Mountains #Travel'],
  ['Ayan Paul','ayanfilm','Film cameras and long walks around Kolkata.',26,
    'Packed one prime lens and a single roll. Every frame has to count. #FilmPhotography #CameraGear #Analog #Photography'],
  ['Diya Shah','diya.cooks','A home kitchen with an open door.',27,
    'Homemade paneer and a second batch of naan because the first disappeared. #IndianFood #HomeCooking #Paneer #Foodie'],
  ['Aryan Rao','aryanalleys','Cats and colourful doors in the old quarter.',28,
    'The owner of this doorstep let me take exactly one portrait. #Cats #Goa #StreetPhotography #PetLife'],
  ['Kavya Iyer','kavya.cycles','Two wheels, a small backpack and a paper map.',29,
    'Took the long route to breakfast and found a quiet lane with no traffic. #Cycling #BikeLife #Fitness #Outdoors'],
  ['Tejas Shah','tejas.dives','Marine life through a waterproof lens.',30,
    'Followed a little orange flash around the reef. Can you spot the clownfish? #Underwater #Ocean #Wildlife #Photography'],
  ['Sana Kapoor','sanareads','Two book clubs and one unread shelf.',31,
    'Finished the last chapter before my tea went cold. What should I read next? #Books #BookClub #Reading #SlowLiving'],
  ['Adil Sayyed','adil.nights','Star trails and adventures after dark.',32,
    'We switched off every torch and waited for our eyes to adjust. #MilkyWay #NightSky #Camping #Astrophotography #Adventure'],
  ['Ishita Das','ishitacolours','Colour studies and festival photographs.',33,
    'Saving this palette for my next poster. The magenta and orange belong together. #Holi #Colour #Art #Design #India'],
  ['Vikram Ray','vikram.clay','Working with clay in a tiny shared studio.',34,
    'Finally pulled an even rim without collapsing the cup. #Pottery #Ceramics #Handmade #StudioLife'],
  ['Avni Bansal','avni.live','Small venues, live bands and good company.',35,
    'That moment when the band stops playing and the whole crowd sings the chorus. #LiveMusic #Concert #Music #NightLife'],
  ['Kai Chen','kai.hikes','Day hikes and pocket cameras.',36,
    'A short path through the trees opened onto this pool. #Waterfalls #Nature #Hiking #Adventure'],
  ['Maya Singh','mayarails','Tracing train routes across India.',37,
    'Window seat on the slow train through the hills. #Railways #SlowTravel #Travel #India'],
  ['Om Malhotra','ompaints','Acrylics, plants and natural light.',38,
    'Moved the easel into the brightest corner of the studio. #Painting #Art #StudioLife #Workspace'],
  ['Priya Sen','priya.hoops','Sunday league player and basketball fan.',39,
    'The best sound on the court is a clean shot through the net. #Basketball #Sports #Fitness #GameDay'],
  ['Farhan Mir','farhanlens','Collecting morning light in historic places.',40,
    'Got to the reflecting pool just in time for the first light. #Agra #TajMahal #Architecture #Travel #Photography'],
  ['Zoya Ali','zoya.codes','Frontend experiments and good coffee.',0,
    'Today I made my portfolio work with a keyboard. The first thing I fixed was the invisible focus ring. #WebDev #Accessibility #CSS #BuildInPublic'],
  ['Finn Brooks','finndesign','Sketching interfaces and sharing prototypes.',0,
    'Before opening a design tool I draw three versions on paper. The third one is usually the simplest. #Design #UIUX #Sketchbook #Creativity'],
  ['Shreya Rao','shreya.data','Student exploring data and machine learning.',0,
    'My first chart of rainfall by month hid the missing days. Added a second chart for coverage and the pattern finally made sense. #DataScience #Python #DataViz #Learning'],
  ['Jaspreet Gill','jaspreetdev','Backend engineer who loves a small side project.',0,
    'A tiny habit that saved my project today: testing a fresh database before the demo. #SQLite #NodeJS #WebDev #Coding'],
  ['Ritu Kale','rituwrites','Short fiction and the occasional workshop.',0,
    'Writing prompt for tonight: the last local train arrives carrying only one passenger. Who gets off? #Writing #Mumbai #Storytelling #CreativeWriting'],
  ['Dhruv Mehta','dhruvbuilds','Weekend developer and game jam regular.',0,
    'Made a puzzle game with just two buttons. The playtest taught me my tutorial needed half the words. #GameDev #Gaming #IndieGames #JavaScript'],
  ['Sara Dean','sara.moves','Dance rehearsals, playlists and city walks.',0,
    'Learning eight counts slowly before trying the whole routine has made practice much more fun. #Dance #Practice #Music #Fitness'],
  ['Manav Verma','manav.ml','Building my first machine learning portfolio.',0,
    'I added a confusion matrix to my crop recommendation demo. Now I can explain which classes the model mixes up. #MachineLearning #AI #DataScience #Python'],
  ['Nia Cole','nia.creates','Design systems, lettering and small print runs.',0,
    'What two fonts would you pair for a travel journal? I am trying a narrow serif with a round sans. #Typography #GraphicDesign #Design #Art'],
  ['Vivek Nair','vivek.dev','Node.js tinkerer and campus hackathon volunteer.',0,
    'Our hackathon demo ran completely offline. Bundling the fonts and photos locally was worth it. #Hackathon #NodeJS #WebDev #Tech'],
  ['Simran Jain','simranstudies','Study notes from a computer science degree.',0,
    'My favourite way to revise SQL joins is drawing two tiny tables and predicting the output before running it. #SQL #StudyTips #Coding #StudentLife'],
  ['Aarav Shah','aarav.photo','Portraits in natural light.',0,
    'Portrait tip from a cloudy afternoon: turn your subject towards the window and switch off the ceiling light. #Portraits #Photography #PhotoTips #Lighting'],
  ['Tanya Kapoor','tanya.travel','Weekend hikes outside Mumbai.',0,
    'Planning a day trip from Mumbai by local train. What is your favourite stop for a long walk and a good vada pav? #Mumbai #Travel #Weekend #StreetFood'],
  ['Neil Patil','neiltech','Open source contributor and coffee enthusiast.',0,
    'My first contribution was a fix to the setup instructions. The maintainer tried the steps on Windows before merging. #OpenSource #GitHub #WebDev #Learning']
];

const responses = [
  'Those mountain reflections look like a painting.', 'Goa in the evening is my favourite.', 'I would stay for a second cup in this café.',
  'The closest balloon looks huge!', 'That red jeep is the perfect bit of colour.', 'I am still trying to pour a leaf.',
  'I love how the blue changes between the buildings.', 'Please tell Mango I said hello!', 'Save me a spot by that palm tree.',
  'I vote for warm amber next.', 'Where did you find these momos?', 'The red looks so good against the old pink walls.',
  'That flash of blue was worth waiting for.', 'I like the glaze on the smallest one.', 'Adding this route to my weekend list.',
  'That angle makes the sky part of the building.', 'I can almost hear the water.', 'Did you plant these from seed?',
  'Fresh strings make such a difference.', 'That strawberry topping looks incredible.', 'I remember sitting by that turn with a cup of tea.',
  'Which film did you pack?', 'Saving this for Sunday lunch.', 'A very patient model.',
  'Do you plan your rides or just follow the quiet streets?', 'The colours on that reef are unreal.', 'I just started a collection of short stories.',
  'The orange tent makes this photo.', 'This would make a lovely print.', 'I am still learning to centre the clay.',
  'I can hear the crowd just looking at this.', 'Is there a path down to the water?', 'A window seat makes all the difference.',
  'That light on the easel!', 'We need a rematch next Sunday.', 'You caught the reflection at exactly the right moment.'
];

module.exports = function upgradeCommunity(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author INTEGER NOT NULL REFERENCES users(id),
      caption TEXT NOT NULL DEFAULT '',
      photo BLOB NOT NULL, mime TEXT NOT NULL,
      created INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS active_stories ON stories(expires);
  `);
  const upgrade = db.transaction(() => {
    if (db.prepare('SELECT 1 FROM migrations WHERE name=?').get('community-v2')) return;
    const used = db.prepare('SELECT id FROM users WHERE handle=?');
    const addUser = db.prepare('INSERT INTO users(name,handle,bio,portrait) VALUES (?,?,?,?)');
    const added = creators.map(([name, handle, bio], i) => {
      // A real account might have taken a sample handle in v1. Leave it untouched.
      let unique = handle;
      for (let n = 2; used.get(unique); n++) unique = handle.slice(0, 18) + '_' + n;
      return addUser.run(name, unique, bio, i + 10).lastInsertRowid;
    });
    const samples = db.prepare('SELECT id FROM users WHERE password_hash IS NULL ORDER BY id').all().map(row=>row.id);
    const insert = db.prepare('INSERT INTO posts(author,body,scene,created) VALUES (?,?,?,?)');
    const reply = db.prepare('INSERT INTO comments(post,author,body,created) VALUES (?,?,?,?)');
    const like = db.prepare('INSERT OR IGNORE INTO likes(user,post) VALUES (?,?)');
    const connect = db.prepare('INSERT OR IGNORE INTO follows(follower,followed) VALUES (?,?)');
    const now = Date.now();
    for (const [i,id] of samples.entries()) {
      for (let j = 1; j <= 6 + (i * 5 % 14); j++) {
        const other = samples[(i + j * 7) % samples.length];
        if (id !== other) connect.run(id,other);
      }
    }
    const oldAuthor = db.prepare('SELECT id FROM users WHERE portrait=? AND password_hash IS NULL');
    const addNote = (portrait,body) => {
      const user = oldAuthor.get(portrait);
      if (user) insert.run(user.id,body,0,now - portrait * 8400000);
    };
    addNote(3,'Trying to draw the same street corner every Friday. This week I only used two colours. #Illustration #Sketchbook #Art #Design');
    addNote(1,'Which Sahyadri trail would you pick for a slow Sunday walk? #Pune #Hiking #Nature #Sahyadris');
    for (let i=creators.length-1; i>=0; i--) {
      const [, , ,scene,body] = creators[i];
      const author = added[i];
      const created = now - (6 + i * 16 + Math.floor(i/6) * 35) * 60000;
      const post = insert.run(author,body,scene,created).lastInsertRowid;
      const peers = samples.filter(id=>id!==author);
      for (let j=0; j<8 + ((26+i*11)%34); j++) {
        like.run(peers[(j+i*13)%peers.length],post);
      }
      if (responses[i]) reply.run(post,peers[i%peers.length],responses[i],created+80000);
      if (i===0) {
        reply.run(post,added[4],'How early did you have to leave for this view?',created+127000);
        reply.run(post,author,'We set off at 4:30. Packed breakfast the night before!',created+205000);
      }
    }
    db.prepare('INSERT INTO migrations VALUES (?)').run('community-v2');
  });
  upgrade.immediate();
};
