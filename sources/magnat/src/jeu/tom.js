/* Magnat — Tom Frank commente les grands moments de la partie.
   Tout le monde lit la même phrase : elle dépend du numéro du coup, pas du hasard. {p} : le joueur concerné, {q} : l'autre joueur.
   Jamais d'accord au masculin ou au féminin sur un joueur : on ne sait pas qui joue. */
(function (M) {
  'use strict';
  const TOUS = {
    loyer: ["{p}, respire. Ce n'est que de l'argent. Enfin, c'était.", 'Ça fait cher la nuit, sans le petit-déjeuner.', "{q}, tu m'invites au restaurant ? Juste comme ça.", "{p}, je t'aurais bien prêté. Mais non."],
    groupe: ['{p} a toute la rue. Il va falloir dire bonjour en passant.', "C'était mon plan depuis le début. Demandez à mon échelle.", "Un groupe complet ! J'avais parié sur quelqu'un d'autre, mais bravo."],
    hotel: ['Un hôtel ! Je prends la chambre avec vue sur mon échelle.', "J'ai aidé au chantier. Ne vous appuyez pas sur le mur du fond.", '{p}, mets-moi une nuit de côté. Je paie en conseils.'],
    prison: ["{p}, je t'apporte des oranges. Et une échelle, au cas où.", "Prends le lit du haut, j'ai cassé celui du bas.", "Je témoignerai pour toi. Ça n'a jamais aidé personne."],
    faillite: ["{p}, j'ai un canapé. Il est sous l'échelle.", "Je t'avais pourtant donné tous mes conseils. Ah. Voilà.", "Une minute de silence… Bon, c'est long, une minute."],
    marche: ["Marché conclu ! Je n'ai rien compris, mais j'ai applaudi.", 'Et ma commission ?', "Tout le monde sourit. Quelqu'un a forcément tort."],
    cagnotte: ["{p} rafle tout ! C'est moi qui tenais le sac. De rien.", 'Il y avait un bouton de ma veste dedans. Je le récupère.'],
    tete: ["{p} prend la tête. Je l'ai toujours dit, depuis dix secondes.", 'Du nouveau tout en haut : {p}. Prévenez les autres. Doucement.'],
    mitemps: ["C'est la mi-temps ! Quelqu'un a vu mon échelle ?", 'Moitié de partie. On change de côté. Non ? Tant pis.'],
    dernier: ["Dernier tour ! C'est le moment de faire n'importe quoi.", "Dernier tour. J'enlève l'échelle, personne ne sort."],
    fauche: ["{p} compte ses pièces. J'en ai une, mais j'y tiens.", "{p}, regarde sous le plateau. J'y perds toujours de la monnaie."]
  };
  // Chaque plateau ajoute les siennes. « seul » : là, les phrases communes ne vont pas (on n'y va pas en prison).
  const EN_PLUS = {
    cosmo: {
      seul: ['prison'],
      loyer: ["{p}, reviens hier : c'était moins cher.", "À ce prix-là, l'oxygène est compris, j'espère."],
      groupe: ['{p} a toute une époque. Essuyez vos pieds en entrant.', "Un groupe complet ! Je l'avais lu dans le journal de demain."],
      hotel: ['Un hôtel ! La gravité est en supplément.', "J'ai aidé au chantier. Il sera fini avant d'avoir commencé."],
      prison: ['{p}, à tout à l\'heure. Et à tout à l\'heure. Et à tout à l\'heure.', "On s'y fait, à la boucle. On s'y fait, à la boucle.", "Si tu croises le moi d'hier, dis-lui de ramener l'échelle."],
      faillite: ["{p}, je te dépose quelque part ? J'ai une place en 1851.", 'Rien de grave : dans une autre dimension, tu gagnes.'],
      marche: ['Marché conclu dans toutes les dimensions. Sauf la mienne.', 'J\'ai vu comment ça finit. Je ne dis rien.'],
      cagnotte: ["{p} rafle tout ! Même la monnaie de l'an prochain."], tete: ['{p} prend la tête. Je le savais déjà la semaine prochaine.'],
      mitemps: ["C'est la moitié. Ou le début, vu d'en face."], dernier: ["Dernier tour ! Après, on remet les horloges à l'heure."], fauche: ["{p} n'a plus de quoi faire le plein de comètes."]
    },
    wtf: {
      seul: ['prison'],
      loyer: ["{p}, on peut payer en nouilles ? J'ai demandé. C'est non.", "Ça fait beaucoup de cornichons. J'en ai vu rouler un."],
      groupe: ['{p} a la collection complète. On gagne un aspirateur, non ?', "Un groupe complet ! Quelqu'un doit manger le carton."],
      hotel: ["Un hôtel ! Il est gonflable. N'approchez pas mon échelle.", "J'ai choisi la moquette. Elle bouge un peu."],
      prison: ['{p}, prends des notes. Personne ne les lira.', 'Courage. La mienne dure depuis mardi.', "Dis « on en reparle » et recule lentement vers la porte."],
      faillite: ["{p} n'a plus un cornichon. Je lance une collecte de moutarde.", 'On a regardé sous le tapis. Il y avait un autre tapis.'],
      marche: ['Marché validé par un pigeon. Il avait une cravate.', "J'aurais demandé un toboggan en plus."],
      cagnotte: ['{p} rafle tout ! Applaudissez avec les coudes.'], tete: ['{p} prend la tête. Merci de la rendre après usage.'],
      mitemps: ["C'est la mi-temps. Le fromage change de camp."], dernier: ['Dernier tour ! Que tout le monde échange ses chaussettes.'], fauche: ["{p}, j'ai un bon de réduction. Sur un parapluie. À trous."]
    },
    cine: {
      seul: [],
      loyer: ['{p}, garde bien le ticket. On ne rembourse pas.', "Grosse scène d'émotion. On la garde, elle est bonne."],
      groupe: ['{p} a toute la saga. Je fais une figuration dans le deux.', "Un groupe complet ! C'était écrit dans le scénario. Page 3."],
      hotel: ["Un hôtel ! En vrai, c'est un décor. Ne poussez pas la porte.", "Je joue le groom. J'ai répété toute la nuit."],
      prison: ['Coupez ! On la refait, avec plus de barreaux.', "{p} derrière les barreaux ! Le public n'a rien vu venir."],
      faillite: ['{p} quitte le film. Mettez de la musique triste.', 'Fin du rôle pour {p}. Il reste la scène après le générique.'],
      marche: ['Marché conclu ! Je veux mon nom au générique.', 'Belle négociation. On la refait avec des larmes ?'],
      cagnotte: ["{p} rafle la recette ! Moi, j'ai rendu les lunettes 3D."], tete: ["{p} prend la tête d'affiche. Je suis juste derrière, sur la photo."],
      mitemps: ['Entracte ! Qui a pris mon pop-corn ?'], dernier: ['Dernière bobine ! Personne ne sort avant la fin.'], fauche: ["{p} n'a plus de quoi payer un pop-corn. Personne, remarquez."]
    }
  };
  const GRANDS = ['faillite', 'dernier', 'mitemps', 'cagnotte'], vus = {};
  const liste = (th, k) => { const e = EN_PLUS[th] || {}; return (e[k] || []).concat((e.seul || []).includes(k) ? [] : TOUS[k] || []); };
  let der = -99;
  M.Tom = {
    genres: Object.keys(TOUS), liste, raz() { der = -99; Object.keys(vus).forEach(k => delete vus[k]); },
    // n : numéro du coup. Rien si Tom Frank vient de parler ; jamais deux fois de suite la même phrase.
    dit(th, k, n) {
      const L = liste(th, k); if (!L.length || Math.abs(n - der) < (GRANDS.includes(k) ? 3 : 12)) return null; der = n;
      let i = (n * 7 + k.length * 3) % L.length; if (L.length > 1 && vus[th + k] === i) i = (i + 1) % L.length; vus[th + k] = i; return L[i];
    }
  };
})(window.M);
