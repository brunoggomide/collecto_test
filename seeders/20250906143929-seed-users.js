'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash('secret123', 10); 
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        name: 'Demo User',
        email: 'demo@collecto.test',
        password: passwordHash,
        balance: 10000.00, 
        created_at: now,
        updated_at: now
      }
    ], {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', { email: 'demo@collecto.test' }, {});
  }
};
