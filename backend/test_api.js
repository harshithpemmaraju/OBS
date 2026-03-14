const axios = require('axios');
const jwt = require('jsonwebtoken');

const hallId = '69956470332e8849a0692bd0'; // imax
const userId = '699562be332e8849a0692b80'; // organizer
const token = jwt.sign({ id: userId, role: 'organizer' }, 'supersecretkey123', { expiresIn: '1h' });

axios.get(`http://localhost:5001/api/venue/screens/all/${hallId}`, {
    headers: { Authorization: `Bearer ${token}` }
}).then(res => {
    console.log('Success:', res.data.length, 'screens found');
    res.data.forEach(s => console.log(' -', s.name));
}).catch(err => {
    console.error('Error:', err.response ? err.response.status : err.message);
    if (err.response) console.error(err.response.data);
});
