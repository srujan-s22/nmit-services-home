# NMIT Digital Services - home page

The home page of https://services.nmit.ac.in. Plain HTML, CSS and JavaScript.
No build step, no dependencies, no external requests (fonts are self-hosted).

## Files

    index.html            the page
    css/styles.css        all styles
    js/main.js            optional effects (menu, scroll reveal, quick-access animation, live previews)
    assets/logos/         NMIT wordmark and the three service logos (SVG)
    assets/fonts/         Newsreader and Public Sans (SIL Open Font License, licences included)
    assets/icons/         favicon and touch icons

## Run it locally

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

## Deploy

Copy the whole folder's contents to the web root that serves
`https://services.nmit.ac.in/` so that `index.html` answers at `/`.

The web server must keep routing these paths to their own applications,
not to this folder:

- `/transport/login`
- `/student-validator/`
- `/hackleague`

All asset paths are relative, so the folder also works from a sub-path.

## Where to edit

- Service links and the support email: search `index.html` for `services.nmit.ac.in` and `support.services@nmit.ac.in`.
- Colours and sizes: the `:root` block at the top of `css/styles.css`.
- The page is fully usable with JavaScript turned off, and respects the
  "reduce motion" system setting.
