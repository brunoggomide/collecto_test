'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Busca produtos para saber total_shares e preço
    const [products] = await queryInterface.sequelize.query(
      'SELECT id, total_shares, share_price FROM products'
    );

    const now = new Date();
    const rows = [];

    for (const p of products) {
      for (let i = 0; i < p.total_shares; i++) {
        rows.push({
          product_id: p.id,
          price: p.share_price,
          is_available: true,
          user_id: null,
          created_at: now,
          updated_at: now
        });
      }
    }

    // Insere em lotes para evitar pacotes muito grandes
    const chunkSize = 1000;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      // eslint-disable-next-line no-await-in-loop
      await queryInterface.bulkInsert('product_shares', chunk, {});
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('product_shares', null, {});
  }
};
