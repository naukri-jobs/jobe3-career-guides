function insertScriptBasedOnHostname() {
  var script = document.createElement('script');
  script.id = 'LA_COLLECT';
  script.type = 'text/javascript';
  script.async = true;
  script.charset = "UTF-8"

  if (location.hostname.includes('naukri-jobs.github.io')) {
    // script.src = '//api.tongjiniao.com/c?_=706161391754375168';
    script.src = '//sdk.51.la/js-sdk-pro.min.js?id=3K7H4GcnwGeDLzw0&ck=3K7H4GcnwGeDLzw0'
  } else if (location.hostname.includes('jobe3.com')) {
    // script.src = '//api.tongjiniao.com/c?_=706987418761547776';
    script.src = '//sdk.51.la/js-sdk-pro.min.js?id=3K7GqwJhFMS57UWq&ck=3K7GqwJhFMS57UWq&autoTrack=true'
  } else {
    return;  
  }

  document.head.appendChild(script);
}

insertScriptBasedOnHostname()