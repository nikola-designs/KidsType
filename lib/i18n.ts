export type Language = "en" | "sr";

export const TEXT = {
  en: {
    title: "Let them press every key.",
    intro: "It turns your computer into a typing toy, but the danger stays far away from your files.",
    start: "Start playing", savedPages: "Saved pages", soundOn: "Sound on", soundOff: "Sound off",
    exit: "To get out, hold down", exitLearned: "That's it. That is how you get out.", howItWorks: "How it works", getShort: "Download",
    exitTouch: "To get out, press and hold the note at the top right.",
    wayOut: "Grown-ups: hold Esc to get out", wayOutTouch: "Grown-ups: press and hold here",
    forParents: "For parents", getApp: "Get the app",
    appTitle: "On your computer, it locks even more keys.",
    appNote: "A browser can't hold back every key. The app can: shortcuts, switching windows and quitting all wait until you hold Esc.",
    get: "Download for", systems: { mac: "Mac", win: "Windows" },
    needs: { mac: "Apple silicon and Intel", win: "Windows 10 and 11" },
    promises: [
      ["Their drawings stay with you", "The last 5 pages are kept on this computer. Nothing is uploaded."],
      ["Nothing to buy, nothing to sign up for", "No ads and no accounts. You open it and they play."],
      ["No scores and no mistakes", "Every key does something nice, so there is no wrong way to play."]
    ],
    firstTime: "Opening it the first time",
    steps: {
      mac: ["Open the downloaded file and drag Kids Type into Applications.", "Open it. The Mac will say it can't check the app, because it isn't registered with Apple yet. Close that message.", "Go to System Settings, Privacy & Security, scroll down and choose Open Anyway."],
      win: ["Open the downloaded file.", "Windows may say it protected your PC, because the app isn't registered with Microsoft yet. Choose More info, then Run anyway."]
    },
    allowNote: "To lock Command, Fn, Spotlight and the other system keys too, turn on Kids Type under Accessibility.", allow: "Open settings",
    close: "Close", quit: "Quit",
    pages: "Their pages", noPages: "No pages yet",
    pagesNote: "The last 5 pages stay on this computer. Save the ones you love, or print them for the fridge.",
    noPagesNote: "Whatever they type and draw will be kept here for you.",
    signature: "Signature on the drawings", signatureName: "Who drew it", signatureHint: "Drawn by Petra", signatureDate: "Date of the drawing", signaturePlace: "Where", places: { left: "Left", middle: "Middle", right: "Right" },
    back: "Back", keepPlaying: "Keep playing", savePng: "Save PNG", saveJpeg: "Save JPEG", saveSvg: "Save SVG", print: "Print",
    remove: "Delete", removeSure: "Delete for good?", pageFrom: "Page from",
    crayons: "Crayons", crayon: "crayon", eraser: "Eraser", newPage: "New page", deleteKey: "Delete", spaceKey: "Space",
    size: { s: "Small letters", m: "Medium letters", l: "Large letters" },
    instruments: { piano: "Piano", xylophone: "Xylophone", guitar: "Guitar", drums: "Drums", shaker: "Shaker" },
    tunes: ["Twinkle Twinkle Little Star", "Frère Jacques", "Ode to Joy", "Jingle Bells"], stop: "Stop the tune"
  },
  sr: {
    title: "Neka pritisnu svaki taster.",
    intro: "Pretvara tvoj računar u igračku za kucanje, ali opasnost ostaje daleko od tvojih fajlova.",
    start: "Počni igru", savedPages: "Sačuvani crteži", soundOn: "Zvuk uključen", soundOff: "Zvuk isključen",
    exit: "Za izlaz drži dugo", exitLearned: "To je to. Tako se izlazi iz igre.", howItWorks: "Kako radi", getShort: "Preuzmi",
    exitTouch: "Za izlaz pritisni i drži natpis gore desno.",
    wayOut: "Za odrasle: drži Esc za izlaz", wayOutTouch: "Za odrasle: pritisni i drži ovde",
    forParents: "Za roditelje", getApp: "Preuzmi aplikaciju",
    appTitle: "Na računaru zaključava još više tastera.",
    appNote: "Browser ne može da zadrži svaki taster. Aplikacija može: prečice, prelazak na druge prozore i gašenje čekaju dok ti ne zadržiš Esc.",
    get: "Preuzmi za", systems: { mac: "Mac", win: "Windows" },
    needs: { mac: "Apple silicon i Intel", win: "Windows 10 i 11" },
    promises: [
      ["Crteži ostaju kod vas", "Na ovom računaru se čuva poslednjih 5. Ništa se nigde ne šalje."],
      ["Nema kupovine ni prijavljivanja", "Bez reklama i naloga. Otvoriš i igra počinje."],
      ["Nema poena ni grešaka", "Svaki taster uradi nešto lepo, pa ne postoji pogrešan način da se igra."]
    ],
    firstTime: "Kako da je otvoriš prvi put",
    steps: {
      mac: ["Otvori preuzeti fajl i prevuci Kids Type u Applications.", "Pokreni ga. Mac će reći da ne može da proveri aplikaciju, jer još nije prijavljena kod kompanije Apple. Zatvori tu poruku.", "Otvori System Settings, Privacy & Security, skroluj nadole i izaberi Open Anyway."],
      win: ["Otvori preuzeti fajl.", "Windows može da kaže da je zaštitio računar, jer aplikacija još nije prijavljena kod Microsofta. Izaberi More info, pa Run anyway."]
    },
    allowNote: "Da zaključaš i Command, Fn, Spotlight i ostale sistemske tastere, uključi Kids Type u delu Accessibility.", allow: "Otvori podešavanja",
    close: "Zatvori", quit: "Ugasi",
    pages: "Njihovi crteži", noPages: "Još nema crteža",
    pagesNote: "Na ovom računaru ostaje poslednjih 5 crteža. Sačuvaj one koje voliš ili ih odštampaj za frižider.",
    noPagesNote: "Ovde će te čekati sve što otkucaju i nacrtaju.",
    signature: "Potpis na crtežima", signatureName: "Ko je nacrtao", signatureHint: "Nacrtala Petra", signatureDate: "Datum crteža", signaturePlace: "Mesto", places: { left: "Levo", middle: "Sredina", right: "Desno" },
    back: "Nazad", keepPlaying: "Nastavi igru", savePng: "Sačuvaj PNG", saveJpeg: "Sačuvaj JPEG", saveSvg: "Sačuvaj SVG", print: "Štampaj",
    remove: "Obriši", removeSure: "Obrisati zauvek?", pageFrom: "Crtež od",
    crayons: "Bojice", crayon: "bojica", eraser: "Gumica", newPage: "Novi list", deleteKey: "Obriši", spaceKey: "Razmak",
    size: { s: "Mala slova", m: "Srednja slova", l: "Velika slova" },
    instruments: { piano: "Klavir", xylophone: "Ksilofon", guitar: "Gitara", drums: "Bubnjevi", shaker: "Zvečka" },
    tunes: ["Blistaj, blistaj, zvezdo mala", "Bratec Martine", "Oda radosti", "Zvončići"], stop: "Zaustavi melodiju"
  }
};
export type Text = (typeof TEXT)["en"];
