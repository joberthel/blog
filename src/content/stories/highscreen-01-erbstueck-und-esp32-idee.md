---
title: "Teil 1: Ein Erbstück ohne Gedächtnis und die Idee mit dem ESP32"
date: 2026-11-25
project: highscreen-organizer
---

Auf meinem Esstisch liegt ein alter **Highscreen Handy Organizer**. Ein kleiner
DOS-5.0-Taschencomputer, ursprünglich von meinem Opa, den mein Bruder und ich
irgendwann von unserem Onkel bekommen haben. Technisch ist das Gerät sehr schlicht,
aber für mich hängt viel daran: Anfang der 2000er habe ich mir den QBasic-Crashkurs von 
[QBasic.de](http://qbasic.de/) heruntergeladen und ausgedruckt. Ich habe gelernt was Variablen
und Schleifen sind und meine ersten eigenen Programme auf dem Gerät getippt. Dabei waren kleine 
Helfer, die mir Gleichungen für die Mathehausaufgaben gelöst haben.

![Der Highscreen Handy Organizer auf meinem Schreibtisch](./bilder/highscreen-01-handy-organizer.jpg "Der Highscreen Handy Organizer auf meinem Schreibtisch")

## Das Speicher- und Stromproblem

So charmant das Gerät ist, im praktischen Betrieb hat es ein massives Problem: Es
besitzt keine Festplatte, sondern legt seine Daten auf einer **RAM-Disk** ab. Sobald
der Strom weg ist, ist alles gelöscht, was man darauf geschrieben hat.

Erschwerend kommt hinzu, dass die **9-Volt-Netzteilbuchse** schon seit jeher defekt
ist (der Pin in der Buchse ist abgebrochen). Der Organizer läuft deshalb nur mit
zwei AA-Batterien, was das Risiko, plötzlich mit einer leeren RAM-Disk dazustehen,
natürlich noch verstärkt.

Zwar hat das Gehäuse zwei Schächte für Speicherkarten (bis maximal 1 MB), aber
diese Karten waren schon früher teuer und schwer aufzutreiben. Weil das Gerät so alt
ist, funktioniert obendrein nur ein kleiner Bruchteil der Karten überhaupt darin.
Und selbst mit passender Karte bliebe die Frage, wie man von einem heutigen Rechner
ohne alte Spezial-Hardware vernünftig Dateien darauf bekommt.

## Die Idee: ESP32 + SD-Karte über serielles INTERLNK

Ich erinnere mich, dass ich zu Schulzeiten mit einem Windows 95 im DOS-Modus mit `INTERSVR`
Dateien über die serielle Schnittstelle übertragen hatte. Beim Durchschauen des vorinstallierten 
Systems fiel mir auf: Obwohl auf dem Handy Organizer ein stark abgespecktes MS-DOS 5.0 läuft, ist
das originale **`INTERLNK.EXE`** bereits mit drauf und eine serielle Schnittstelle 
über einen proprietären Stecker hat das Gerät ebenfalls.

Damit war der Plan geboren:

- Ein **ESP32** bekommt ein **SD-Kartenmodul** und einen RS-232-Pegelwandler.
- Über die serielle Schnittstelle spricht der ESP32 direkt mit dem originalen
  `INTERLNK` auf dem Highscreen Handy Organizer.
- Für das alte DOS-Gerät taucht die SD-Karte ganz normal als Laufwerksbuchstabe auf 
  ohne irgendeine Zusatzsoftware erst mühsam auf die RAM-Disk tippen zu müssen.
- Auf der anderen Seite spannt der ESP32 im WLAN eine kleine **Weboberfläche** auf,
  über die man vom modernen PC aus Dateien einfach per Drag & Drop auf die SD-Karte
  ziehen kann.

## Die erste Hürde: Wie spricht INTERLNK eigentlich?

Bei aller Euphorie steht vor der Bastelei am ESP32 erst einmal ein grundsätzliches
Problem: Das `INTERLNK`/`INTERSVR`-Protokoll von Microsoft ist proprietär und
nirgendwo offiziell spezifiziert. Es gab zwar mal geleakten DOS-Quellcode im Netz,
aber wegen der rechtlichen Unsicherheit will ich einen großen Bogen darum machen.

Bleibt also der saubere Weg: Das Protokoll im **Clean-Room-Verfahren selbst reverse
engineeren**. So kompliziert kann ein serielles Protokoll aus den frühen 90ern
eigentlich nicht sein...
