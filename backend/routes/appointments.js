const express = require('express');
const router = express.Router();
const db = require('../db');

// BOOK APPOINTMENT
router.post('/', (req, res) => {
  const {
    counselorId,
    date,
    timeSlot,
    purpose,
    reason
  } = req.body;

  // TEMP: hardcode student (later we get from token)
  const studentId = 1;

  const query = `
    INSERT INTO appointment 
    (StudentID, CounselorID, AppointmentDate, AppointmentTime, ConcernDescription)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [studentId, counselorId, date, timeSlot, reason || purpose],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });

      res.json({
        message: 'Appointment booked!',
        appointmentId: result.insertId
      });
    }
  );
});

router.get('/', (req, res) => {
  const { studentId } = req.query;

  let query = `SELECT * FROM vw_appointments`;
  let params = [];

  if (studentId) {
    query += ` WHERE StudentID = ?`;
    params.push(studentId);
  }

  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});
module.exports = router;