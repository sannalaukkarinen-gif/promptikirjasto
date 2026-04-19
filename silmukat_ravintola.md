# Python-silmukat ravintola-alalla

## 1) Selkokielinen selitys
Silmukka on koodirakenne, joka toistaa samaa toimintoa monta kertaa peräkkäin ilman, että sinun tarvitsee kirjoittaa samaa koodia uudestaan. Pythonissa käytetään yleisimmin `for`-silmukkaa, kun tiedetään montako kertaa toistetaan, ja `while`-silmukkaa, kun toistetaan niin kauan kuin ehto on tosi.

## 2) Alan työtilanteen esimerkki
Aamuvuorossa ravintolan kokki käy läpi päivän ruokalistan ja tarkistaa jokaisen annoksen raaka-aineet varastosta. Sen sijaan, että kokki (tai ohjelma) kirjoittaisi saman tarkistuksen jokaiselle annokselle erikseen, silmukka käy automaattisesti läpi koko listan ja ilmoittaa, jos joku raaka-aine on loppumassa.

## 3) Koodiesimerkki kommentein

```python
# Lounaslistan annokset listana
lounaslista = ["lohikeitto", "lihapullat", "kasvispihvi", "uunikala"]

# for-silmukka käy läpi jokaisen annoksen listassa
for annos in lounaslista:
    # Tulostetaan annos asiakkaalle näytettäväksi
    print(f"Tänään tarjolla: {annos}")

# while-silmukka: pöytään tarjoillaan leipää niin kauan kuin kori ei ole täynnä
leipia_korissa = 0
while leipia_korissa < 5:
    leipia_korissa += 1  # lisätään yksi leipä koriin
    print(f"Korissa on nyt {leipia_korissa} leipää")

print("Leipäkori on valmis pöytään!")
```

## 4) Harjoitustehtävä
Tee ohjelma, jossa on lista `juomat = ["kahvi", "tee", "mehu", "vesi"]`. Kirjoita `for`-silmukka, joka tulostaa jokaisesta juomasta lauseen muodossa: **"Tarjoilemme juomaa: kahvi"** jne. Bonus: laske `while`-silmukalla, kuinka monta kuppia kahvia voidaan kaataa yhdestä pannusta, jos pannussa on 10 kupillista ja jokainen asiakas ottaa yhden kupin.
