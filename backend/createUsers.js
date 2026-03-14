const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const createUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/obs_db');
        console.log('Connected to MongoDB');

        // Create Admin
        const adminEmail = 'admin@gmail.com';
        const adminExists = await User.findOne({ email: adminEmail });
        if (!adminExists) {
            await User.create({
                name: 'System Admin',
                email: adminEmail,
                password: 'admin',
                role: 'admin'
            });
            console.log('Admin user created');
        } else {
            adminExists.password = 'admin';
            await adminExists.save();
            console.log('Admin password updated');
        }

        // Create Organizer
        const organizerEmail = 'organizer@gmail.com';
        const organizerExists = await User.findOne({ email: organizerEmail });
        if (!organizerExists) {
            await User.create({
                name: 'Show Organizer',
                email: organizerEmail,
                password: 'organizer',
                role: 'organizer'
            });
            console.log('Organizer user created');
        } else {
            organizerExists.password = 'organizer';
            await organizerExists.save();
            console.log('Organizer password updated');
        }


        console.log('Seeding completed');
        process.exit();
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

createUsers();
