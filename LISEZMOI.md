# Bagarre de Peluches

## Jouer tout de suite, sans internet
Ouvre `bagarre.html` dans un navigateur. Deux modes : à deux sur le même écran, ou contre l'ordinateur.

## Jouer dans une activité Discord
Chacun a son propre écran dans une activité. Il faut donc que `serveur.js` tourne pendant la soirée pour relier les joueurs. Les deux premiers jouent, les autres regardent et attendent leur tour.

1. Sur l'ordinateur qui héberge, avec Node installé, dans ce dossier : `node serveur.js`
2. Installe `cloudflared`, puis dans un autre terminal : `cloudflared tunnel --url http://localhost:3000`. Il affiche une adresse en `https://….trycloudflare.com`.
3. Sur https://discord.com/developers/applications, crée une application.
4. Dans **Activities**, active les activités. Dans **URL Mappings**, mets l'adresse du tunnel, sans `https://`, en face de `/`.
5. Dans **Installation**, prends le lien d'installation et ajoute l'application à ton serveur Discord.
6. Dans Discord : Paramètres, Avancés, active le **mode développeur**.
7. Va dans le salon vocal, ouvre le lanceur d'activités et choisis ton application. Chacun clique ensuite sur **Jouer avec le vocal**.

L'adresse du tunnel change à chaque lancement : il faut alors refaire l'étape 4. Après la soirée, retire cette adresse du portail.

Tant que l'application n'est pas validée par Discord, son accès peut être limité. Si un ami ne la voit pas, ajoute-le comme testeur dans **App Testers**.

## Jouer en ligne sans Discord
Partage l'adresse du tunnel et clique sur **En ligne**. Pour un salon à part, ajoute `/?salle=nom` à la fin.

## Versions gardées
- `versions/bagarre-v1-duel.html` : duel local et ordinateur
- `versions/bagarre-v2-en-ligne.html` : la même chose, plus le jeu en ligne (identique à `bagarre.html`)
