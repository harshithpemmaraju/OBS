const mongoose = require('mongoose');
const fs = require('fs');
mongoose.connect('mongodb://127.0.0.1:27017/obs_db').then(async () => {
    const halls = await mongoose.connection.db.collection('halls').find().toArray();
    const screens = await mongoose.connection.db.collection('screens').find().toArray();
    fs.writeFileSync('db_dump.json', JSON.stringify({ halls, screens }, null, 2));
    process.exit();
}).catch(err => {
    fs.writeFileSync('db_error.txt', err.stack);
    process.exit(1);
});
