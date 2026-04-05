require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 }).then(() => {
    console.log("SUCCESS");
    process.exit(0);
}).catch(e => {
    console.log("FAILED:", e.message);
    process.exit(1);
});
