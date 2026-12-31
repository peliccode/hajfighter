# Bagarre de Peluches

## Jouer tout de suite, sans internet
Ouvre `bagarre.html` dans un navigateur. Trois modes : à deux sur le même écran, contre l'ordinateur, ou en coop avec deux alliés joués par l'ordinateur.

## Jouer dans une activité Discord
Chacun a son propre écran dans une activité. Il faut donc que `serveur.js` tourne pendant la soirée pour relier les joueurs. Les premiers arrivés jouent (2 en duel, 3 en coop), les autres regardent et attendent leur tour.

1. Sur l'ordinateur qui héberge, avec Node installé, dans ce dossier : `node serveur.js`
2. Installe `cloudflared`, puis dans un autre terminal : `cloudflared tunnel --url http://localhost:3000`. Il affiche une adresse en `https://….trycloudflare.com`.
3. Sur https://discord.com/developers/applications, crée une application.
4. Dans **Activities**, active les activités. Dans **URL Mappings**, mets l'adresse du tunnel, sans `https://`, en face de `/`.
5. Dans **Installation**, prends le lien d'installation et ajoute l'application à ton serveur Discord.
6. Dans Discord : Paramètres, Avancés, active le **mode développeur**.
7. Va dans le salon vocal, ouvre le lanceur d'activités et choisis ton application. Chacun clique ensuite sur **Jouer avec le vocal** pour le duel, ou sur **Coop à 3**.

L'adresse du tunnel change à chaque lancement : il faut alors refaire l'étape 4. Après la soirée, retire cette adresse du portail.

Tant que l'application n'est pas validée par Discord, son accès peut être limité. Si un ami ne la voit pas, ajoute-le comme testeur dans **App Testers**.

## Jouer en ligne sans Discord
Partage l'adresse du tunnel et clique sur **En ligne**. Pour un salon à part, ajoute `/?salle=nom` à la fin.

## Le statut sur le profil Discord
Pendant la partie, le profil affiche « Joue à » suivi du nom de l'application, puis le mode, la vague ou la manche, et la peluche. Le nom affiché est celui de l'application dans le portail Discord.

1. Dans le portail, page **OAuth2**, ajoute `https://127.0.0.1` dans **Redirects**.
2. Copie le **Client ID** et le **Client Secret** de cette page.
3. Donne-les au serveur par des variables d'environnement `DISCORD_CLIENT_ID` et `DISCORD_CLIENT_SECRET`, dans les réglages de ton hébergeur. Sur ton ordinateur : `DISCORD_CLIENT_ID=… DISCORD_CLIENT_SECRET=… node serveur.js`

Ne mets jamais le Client Secret dans le code ni sur GitHub. Chaque joueur doit accepter une fois la demande de Discord. Sans ces réglages, ou s'il refuse, le jeu marche normalement, sans statut détaillé.

## Le mode Coop à 3
Blahaj, Beluga et Charles affrontent ensemble 5 vagues, puis un boss : la Machine à Laver. Charles n'existe que dans ce mode.

L'une des vagues est l'invasion des chaussettes parachutistes 🪂 : des chaussettes descendent du ciel accrochées à un parachute (un slip). Il faut en kicker un bon nombre avant qu'elles n'atterrissent pour réussir la vague. Celles qui touchent le sol sans avoir été kickées perdent leur parachute et deviennent des chaussettes bien normales, à combattre comme les autres.

- Dans le salon, chacun clique sur la peluche qu'il veut. Si elle est prise, les deux joueurs échangent.
- S'il manque du monde, l'ordinateur prend les places libres, au niveau choisi dans le menu par le joueur 1.
- Un ami est à terre : reste près de lui et appuie sur Câlin (R ou O) pour le relever.
- Entre deux vagues, caresse Meowl : toute l'équipe gagne son bonus.
- La partie est perdue si les trois sont à terre en même temps.

Le duel et la coop ont chacun leur salon : les deux peuvent tourner en même temps dans la même activité.
