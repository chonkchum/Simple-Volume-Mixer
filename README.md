<div align="center">
  <img width="128" height="128" alt="icon" src="https://github.com/user-attachments/assets/b8983460-0edd-435f-ae4d-ac52320c664d" />

  # Simple Volume Mixer

  A lightweight, open-source Firefox extension to control and boost audio volume per tab. Built with vanilla JavaScript and the Web Audio API — no dependencies, no trackers, and no background scripts.

  <p>
    <a href="https://addons.mozilla.org/en-US/firefox/addon/simple-volume-mixer/">
      <img src="https://img.shields.io/amo/v/simple-volume-mixer?style=for-the-badge&label=Get%20for%20Firefox&logo=firefox-browser&logoColor=white&color=ff6a00" alt="Get for Firefox" height="36" />
    </a>
    &nbsp;
    <a href="https://ko-fi.com/chonkchum">
      <img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Support on Ko-fi" height="36" />
    </a>
  </p>
</div>


## Features

* Adjust and boost audio per tab from **0% to 400%**
* Quick presets (**50%**, **100%**, **200%**, **300%**) + mouse-wheel control
* Toolbar badge showing the active volume level
* Matches your Firefox light or dark theme
* Zero data collection - runs only when you click the icon

## Installation

### Firefox Add-ons

Install directly from [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/simple-volume-mixer/).

### Manual Install

1. Clone this repository:

   ```bash
   git clone https://github.com/chonkchum/simple-volume-mixer.git
   ```
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on…** and select `manifest.json`.

## Limitations

* Restricted by Firefox on internal pages (`about:*`) and `addons.mozilla.org`.
* Rare websites serving media without proper CORS headers may mute audio when routed through the Web Audio API.

## License

[MIT](LICENSE)
