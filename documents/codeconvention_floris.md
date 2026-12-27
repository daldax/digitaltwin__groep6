## Algemeen
- Ik zou zeggen probeer voor elke public method een soort docs te maken, zo hoeft je teamgenoot niet te raden wat de functie doet. (Hier mee bedoel ik net zoals JDocs van vorige project)
- Ik vind leesbaarheid belangrijker dan optimization/snelheid. Hier zit natuurlijk een grens aan maar houd het in gedachten.
- Probeer functies te gebruiken die al in de programmeer taal / framework zitten, deze zijn vaak sneller en beter. Dit kan code ook leesbaarder maken.
- Wees niet bang om kleine herbruikbare stukjes code (functies) te maken. Ook al zijn het private methods binnen een klasse. 
- Geen magic numbers (zoek maar op wat dat is)
- Een functie naam of variable naam moet zo goed mogelijk omscrhijven wat het doet of wat voor waarde het vast houdt. Een tip is om AI te gebruiken om te sparren over een goeie naam als je er niet uitkomt.


## Klasses
- ELKE (met wellicht soms een uitzondering) klasse in een appart bestand. 
- De bestandsnaam is het zelfde als de klasse naam. 
- Het is natuurlijk handig om dit in een map te gooien met een toepasselijke naam, wellicht een map met de zelfde naam als de klasse.



## Github
Zodra je klaar bent met een user storie of fix wordt het naar de branch **develop** gemerged. 
De code in de branch **main** moet gezien worden als productie code. Deze code zou dus in een productie omgeving kunnen draaien. Hier komt dus alleen code die echt HELEMAAL af is en ready voor gebruik, dit zijn meestal geen kleine updates dus.
Wellicht is dit niet zo toepasselijk tijdens school project maar wel handig om in gedachte te nemen. 



### Na het mergen
Zodra je jouwn branch gemerged hebt in develop is het de bedoeling dat je, je branch verwijderd. Let dan natuurlijk wel even op dat je de juiste verwijderd en zeker weet dat het mergen goed is gegaan. Volgens mij is op Github verwijderen ook echt voor altijd weg. 
Let op: vaak is er nog wel een local branch op je eigen machine, het is handig om die dan ook te verwijderen om het overzichtelijk te houden.

### Commits
- De commit naam / omschrijving hoeft niet persee heel uitgebreid maar zet er wel wat nuttigs bij. aub. pls. pls. pls. Dat maakt het herstellen/terug zetten van oude code makkelijker kwa zoeken.
- Het is niet erg om vaak een commit te maken. Het is een soort save-point in je code. Als je iets bereikt hebt in je code is het goed om een commit te maken, push dit dan ook gelijk.
- Ik zou ongeacht de state van je code aan het einde van de dag je progressie commiten en pushen.

### Branch names
- feature/[userstorie id uit jira] -> voor het uitwerken van een nieuwe user storie.
  voorbeeld: feature/SCRUM-5
- fix/[toepasselijke naam of userstorie id uit jira] -> voor als je een fout aan het fixen bent. Het is niet zo dat als je een bug tegen komt terwijl je een user storie aan het uitwerken bent dat je dan gelijk een nieuwe branch hoeft aan te maken als dat te veel gedoe veroorzaakt.
  Voorbeeld: fix/hele-stomme-bug-fixen
 
