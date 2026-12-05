(() => {
  const platform = new URLSearchParams(location.search).get('platform')?.toLowerCase();
  if (['windows', 'android', 'macos'].includes(platform)) document.getElementById(platform).scrollIntoView();
})();
