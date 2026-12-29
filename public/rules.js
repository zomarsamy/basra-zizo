(function () {
  var url = location.origin + '/', text = 'تعالى نلعب بصرة أونلاين، اتعلّمها في دقيقتين:';
  document.getElementById('wa').href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url + 'rules.html');
  document.getElementById('fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url);
  document.getElementById('cp').onclick = function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { b.textContent = 'اتنسخ ✓'; }, function () { b.textContent = url; });
  };
})();
