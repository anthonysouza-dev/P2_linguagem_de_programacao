var express = require('express');
var router = express.Router();

router.get('/', function(req, res) {
  res.redirect('/PaginaInicial');
});

router.get('/PaginaInicial', function(req, res) {
  res.render('paginaInicial', { title: 'TeamHub' });
});

module.exports = router;
