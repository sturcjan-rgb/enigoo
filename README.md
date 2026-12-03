# Volná místa na zápas – varianta přes GitHub

GitHub Actions každých ~5 minut (v praxi 5–15 min) stáhne data z Enigoo a zveřejní je na GitHub Pages jako `volna-mista.json`. Widget na srsni.com si je odtud načte. Client secret je uložený v GitHub Secrets a do veřejného JSONu se nedostane.

> **Ověř předem u Enigoo:** GitHub nemá pevnou IP adresu. Pokud Enigoo povoluje API jen z určitých IP (chyba 403), tahle varianta nepůjde a je potřeba PHP hosting.

## 1. Repozitář

Kód je v repozitáři [sturcjan-rgb/enigoo](https://github.com/sturcjan-rgb/enigoo). Musí zůstat **veřejný**, GitHub Pages zdarma jinak nejde (kód ani data nejsou tajné, klíč je v Secrets).

## 2. Přihlašovací údaje (Secrets)

*Settings → Secrets and variables → Actions → New repository secret*:

- `ENIGOO_CLIENT_ID`
- `ENIGOO_CLIENT_SECRET`

Volitelně na záložce *Variables* proměnná `ENIGOO_CHANNEL` (např. `web`).

## 3. Zapnout GitHub Pages

*Settings → Pages → Build and deployment → Source:* **GitHub Actions**.

## 4. První spuštění

*Actions → Volná místa z Enigoo → Run workflow*. Po zelené fajfce otevři:

`https://sturcjan-rgb.github.io/enigoo/volna-mista.json`

Uvidíš seznam nadcházejících zápasů; `available` = volná místa, `id` = číslo akce. Když běh skončí červeně, v logu kroku „Stáhnout data z Enigoo“ je důvod (401 = špatné údaje, 403 = scope nebo IP omezení).

Dál už to běží samo. Pozn.: GitHub vypne plánované spouštění ve veřejném repozitáři po 60 dnech bez jakékoli změny v repozitáři; přijde ti e-mail a stačí ho v záložce Actions znovu zapnout.

## 5. Co poslat eSportu

> Dobrý den, prosíme o vložení widgetu s počtem volných míst na zápasy. Na vašem serveru se nic neinstaluje.
>
> Jednou na stránku (nejlépe do patičky šablony):
> ```html
> <script src="https://sturcjan-rgb.github.io/enigoo/volna-mista.js" defer></script>
> ```
> Na místo se seznamem nadcházejících zápasů a volných míst:
> ```html
> <div class="srsni-volna-mista"></div>
> ```
> Případně jen pro jeden zápas (číslo akce z Enigoo), např. vedle tlačítka Vstupenky:
> ```html
> <span class="srsni-volna-mista" data-event-id="123"></span>
> ```
> Vzhled lze upravit přes CSS třídy `.srsni-vm-row`, `.srsni-vm-n`, `.srsni-vm-low` (méně než 10 % volných) a `.srsni-vm-out` (vyprodáno). Data jako JSON: `https://sturcjan-rgb.github.io/enigoo/volna-mista.json` (pole `events[].available`), aktualizace zhruba každých 5–15 minut.
