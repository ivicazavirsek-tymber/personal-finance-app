# Lične finansije – jednostavna web aplikacija

Jednostavna aplikacija za praćenje ličnih finansija na dnevnom, mesečnom i godišnjem nivou. Svi podaci se čuvaju lokalno u brauzeru (localStorage) i ne napuštaju tvoj računar.

## Kako pokrenuti

1. Otvori folder projekta na računaru.
2. Dupli klik na fajl `index.html` (ili desni klik → „Open with” i izaberi omiljeni brauzer – Chrome, Edge, Firefox…).

Ne treba ti nikakav backend, baza podataka, niti dodatna instalacija – radi direktno u brauzeru.

## Funkcionalnosti

- **Unos transakcija**:
  - datum,
  - tip: prihod ili trošak,
  - kategorija (npr. Hrana, Plata, Stanarina),
  - iznos,
  - napomena (opciono).
- **Rezimei**:
  - zbir za **danas**,
  - zbir za **tekući mesec**,
  - zbir za **tekuću godinu**.
- **Tabela transakcija**:
  - filtriranje po periodu (sve, danas, ovaj mesec, ova godina),
  - filtriranje po tipu (sve, samo prihodi, samo troškovi),
  - brisanje pojedinačnih unosa.
- **Brisanje svih podataka** jednim klikom (uz potvrdu).

## Napomena

- Podaci se čuvaju u tvom brauzeru pomoću `localStorage`.
- Ako obrišeš keš/podatke brauzera ili promeniš računar/brauzer, izgubićeš postojeće unose.

