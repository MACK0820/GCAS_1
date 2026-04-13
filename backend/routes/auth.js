const express = require('express');
const router = express.Router();
const db = require('../db');
const jwt = require('jsonwebtoken');

const SECRET = 'secret123';

router.post('/login', (req, res) => {
  const { identifier, password, role } = req.body;

  let table = '';

  if (role === 'student') table = 'student';
  else if (role === 'admin') table = 'admin';
  else if (role === 'counselor') table = 'counselor';
  else if (role === 'superadmin') table = 'super_admin';

  const query = `
    SELECT * FROM ${table}
    WHERE (Email = ? OR Username = ?)
    AND Password = SHA2(?, 256)
  `;

  db.query(query, [identifier, identifier, password], (err, results) => {
    if (err) return res.status(500).json({ error: err });

    if (results.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = results[0];

    const token = jwt.sign(
      { id: user.StudentID || user.AdminID || user.CounselorID },
      SECRET
    );

    res.json({ token, user: { ...user, role } });
  });
});

module.exports = router;