const mongoose = require('mongoose');
mongoose.connect('mongodb://127.0.0.1:27017/obs_db').then(async () => {
    const halls = await mongoose.connection.db.collection('halls').find().toArray();
    const screens = await mongoose.connection.db.collection('screens').find().toArray();
    console.log('Total Halls:', halls.length);
    halls.forEach(h => {
        const hallScreens = screens.filter(s => s.hallId.toString() === h._id.toString());
        console.log(`Hall: ${h.name} (${h._id}) - Screens: ${hallScreens.length}`);
        hallScreens.forEach(s => console.log(`  - Screen: ${s.name} (${s._id})`));
    });
    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
