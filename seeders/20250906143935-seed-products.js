'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert('products', [
      {
        id: 1,
        name: 'Art Piece A',
        description: 'Limited edition print',
        total_value: 5000.00,
        total_shares: 100,
        share_price: 50.00,
        created_at: now,
        updated_at: now
      },
      {
        id: 2,
        name: 'Art Piece B',
        description: 'Original canvas',
        total_value: 9000.00,
        total_shares: 300,
        share_price: 30.00,
        created_at: now,
        updated_at: now
      }
    ], {});
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('products', { id: [1, 2] }, {});
  }
};
