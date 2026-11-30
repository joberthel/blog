---
title: Smarte Funkklingel
summary: Das 868-MHz-Funksignal meiner Honeywell-DC915S-Türklingeln wird mit einem ESP32 und einem CC1101-Modul abgefangen, über eine eigene C++-Library dekodiert und als Push-Nachricht aufs Handy geschickt.
status: pausiert
startedAt: 2026-11-29
draft: true
---

Inzwischen habe ich zwei **Honeywell-Home-DC915S-Türgongs** im Einsatz: einen fest verkabelt im Flur und einen portablen mit Batterien im Büro. Besonders praktisch war der Umbau im Flur. Ich konnte einfach den alten Unterputz-Türgong entfernen, die vorhandenen Leitungen kurz durchmessen und den neuen DC915S direkt an derselben Stelle anschließen. Dadurch funktioniert der alte Klingeltaster an der Haustür ganz normal weiter. Zusätzlich habe ich einen Funktaster draußen ans Tor geschraubt, da manche Postboten sich nicht bis zur Haustür trauen, wenn der Hund draußen ist. Beide Taster – verkabelt wie kabellos – laufen problemlos über dieselben Gongs.

Einen kleinen Haken hat das Ganze im Alltag aber doch: Auf einem großen Hof denkt man nicht jedes Mal daran, den portablen Gong mitzunehmen. Sobald man draußen unterwegs ist, bekommt man das Klingeln schlicht nicht mit. Eine einfache Push-Benachrichtigung aufs Handy wäre genau das fehlende Puzzlestück. Da die Honeywell-Klingeln über das proprietäre **ActivLink-Protokoll auf 868 MHz** funken, kann ein **ESP32** das Signal allerdings nicht direkt empfangen.

**Das Projektziel:** Ein **CC1101-Funkmodul (868 MHz)** per SPI an einen **ESP32** hängen und eine eigene, sauber getrennte **C++-Library** schreiben, die das 48-Bit-ActivLink-Protokoll dekodiert. Durch den modularen Aufbau lässt sich der Empfänger je nach Bedarf entweder **standalone** betreiben (mit direkter Push-Benachrichtigung ans Handy) oder später als eigene Komponente in **ESPHome** einbinden.
