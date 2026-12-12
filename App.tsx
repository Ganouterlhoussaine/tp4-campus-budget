import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, SafeAreaView } from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';
type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

const depensesInitiales: Depense[] = [
  { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true, },
  { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false,},
  { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
  {id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
];

export default function App() {

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [erreur, setErreur] = useState('');

  const [depenses, setDepenses] = useState<Depense[]>(depensesInitiales);
  const [prochainId, setProchainId] = useState(5);

  const [editingId, setEditingId] = useState<number | null>(null);

  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');

  const validerFormulaire = () => { const nom = libelle.trim();
    if (nom === '') {
      setErreur('Veuillez saisir un libellé.');
      return null;
    }
    const texteMontant = montant.trim();
    if (texteMontant === '') {
      setErreur('Veuillez saisir un montant.');
      return null;
    }
    const format = /^\d+([.,]\d{1,2})?$/;
    if (!format.test(texteMontant)) {
      setErreur(
        'Montant invalide : maximum 2 décimales.'
      );
      return null;
    }
    const valeur = Number(
      texteMontant.replace(',', '.')
    );
    if (!Number.isFinite(valeur) || valeur <= 0) {
      setErreur(
        'Le montant doit être supérieur à zéro.'
      );
      return null;
    }
    setErreur('');
    return {
      libelle: nom, montant: valeur, categorie: categorie };
  };

  const ajouterDepense = () => {
    const resultat = validerFormulaire();
    if (!resultat) return;
    const nouvelleDepense: Depense = {
      id: prochainId,
      libelle: resultat.libelle,
      montant: resultat.montant,
      categorie: resultat.categorie,
      validee: false,
    };
    setDepenses((ancien) => [
      ...ancien,
      nouvelleDepense,
    ]);
    setProchainId((ancien) => ancien + 1);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  const budget = 200;
  const nombreDepenses = depenses.length;
  const total = depenses.reduce((somme, d) => somme + d.montant, 0 );
  const totalValide = depenses.filter((d) => d.validee).reduce((somme, d) => somme + d.montant, 0);
  const totalAttente = depenses.filter((d) => !d.validee).reduce((somme, d) => somme + d.montant, 0);
  const budgetRestant = budget - total;

  const changerStatut = (id: number) => {
    setDepenses((ancien) =>
      ancien.map((d) => d.id === id ? { ...d, validee: !d.validee }: d
      )
    );
  };


  const supprimerDepense = (id: number) => {
    setDepenses((ancien) => ancien.filter((d) => d.id !== id)
    );
    if (editingId === id) {
      annulerModification();
    }
  };

  const modifierDepense = (depense: Depense) => {
    setEditingId(depense.id);
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setErreur('');
  };

  const enregistrerModification = () => {
    const resultat = validerFormulaire();
    if (!resultat || editingId === null) return;
    setDepenses((ancien) =>
      ancien.map((d) => d.id === editingId ? {
              ...d,
              libelle: resultat.libelle,
              montant: resultat.montant,
              categorie: resultat.categorie,
            }: d
      )
    );
    annulerModification();
  };

  const annulerModification = () => {
    setEditingId(null);
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setErreur('');
  };

  const depensesFiltrees =
    filtre === 'Toutes' ? depenses : depenses.filter((d) => !d.validee);

  return (

    <SafeAreaView style={styles.container}>
      <FlatList
        data={depensesFiltrees}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.liste}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}> CampusBudget </Text>
            <Text style={styles.sousTitre}> Mes dépenses étudiantes </Text>
            <View style={styles.statistiques}>
              <Text style={styles.total}> Total : {total} MAD </Text>
              <Text> Nombre de dépenses : {nombreDepenses} MAD </Text>
              <Text> Montant validé : {totalValide} MAD </Text>
              <Text> Montant en attente : {totalAttente} MAD </Text>
              <Text style={styles.budget}>
                {budgetRestant >= 0
                  ? `Budget restant : ${budgetRestant} MAD`
                  : `Budget dépassé de ${Math.abs(budgetRestant)} MAD`}
              </Text>
            </View>
            <View style={styles.formulaire}>
              <Text style={styles.titreSection}>
                {editingId !== null
                  ? 'Modifier une dépense'
                  : 'Nouvelle dépense'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Libellé"
                value={libelle}
                onChangeText={setLibelle} />
              <TextInput
                style={styles.input}
                placeholder="Montant en MAD"
                value={montant}
                onChangeText={setMontant}
                keyboardType="decimal-pad" />
              <Text style={styles.label}> Catégorie : </Text>
              <View style={styles.categories}>
                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(
                  (cat) => (
                    <Pressable
                      key={cat}
                      style={[
                        styles.boutonCategorie,
                        categorie === cat && styles.categorieActive,
                      ]}
                      onPress={() => setCategorie(cat)} >
                      <Text
                        style={[
                          styles.texteCategorie,
                          categorie === cat && styles.texteBlanc,
                        ]} > {cat}
                      </Text>
                    </Pressable>
                  )
                )}
              </View>
              {erreur !== '' && (
                <Text style={styles.erreur}> {erreur} </Text>
              )}
              <Pressable
                style={styles.boutonPrincipal}
                onPress={
                  editingId !== null
                    ? enregistrerModification
                    : ajouterDepense } >
                <Text style={styles.texteBlanc}>
                  {editingId !== null
                    ? 'Enregistrer'
                    : 'Ajouter'}
                </Text>
              </Pressable>
              {editingId !== null && (
                <Pressable
                  style={styles.boutonAnnuler}
                  onPress={annulerModification} >
                  <Text style={styles.texteBlanc}>  Annuler </Text>
                </Pressable>
              )}
            </View>
            <View style={styles.filtres}>
              <Pressable
                style={[
                  styles.boutonFiltre,
                  filtre === 'Toutes' && styles.filtreActif, ]}
                onPress={() => setFiltre('Toutes')} >
                <Text
                  style={[
                    styles.texteFiltre,
                    filtre === 'Toutes' && styles.texteBlanc, ]} >
                  Toutes
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.boutonFiltre,
                  filtre === 'En attente' && styles.filtreActif, ]}
                onPress={() => setFiltre('En attente')} >
                <Text
                  style={[
                    styles.texteFiltre,
                    filtre === 'En attente' && styles.texteBlanc,]} >
                  En attente
                </Text>
              </Pressable>
            </View>
            <Text style={styles.titreSection}> Liste des dépenses </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}> Aucune dépense à afficher. </Text> }
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.nomDepense}> {item.libelle} </Text>
            <Text style={styles.montantDepense}> {item.montant} MAD </Text>
            <Text style={styles.categorieDepense}> Catégorie : {item.categorie} </Text>
            <Text
              style={[
                styles.statut,
                item.validee
                  ? styles.validee
                  : styles.attente, ]} > {item.validee ? 'Validée' : 'En attente'}
            </Text>
            <View style={styles.actions}>
              <Pressable
                style={styles.boutonAction}
                onPress={() => changerStatut(item.id)} >
                <Text style={styles.texteAction}>
                  {item.validee
                    ? 'Remettre en attente'
                    : 'Valider'}
                </Text>
              </Pressable>
              <Pressable
                style={styles.boutonModifier}
                onPress={() => modifierDepense(item)} >
                <Text style={styles.texteBlanc}>  Modifier </Text>
              </Pressable>
              <Pressable
                style={styles.boutonSupprimer}
                onPress={() => supprimerDepense(item.id)} >
                <Text style={styles.texteBlanc}> Supprimer </Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FC',
  },
  liste: {
    padding: 18,
    paddingBottom: 30,
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#073B8C',
    textAlign: 'center',
    marginTop: 15,
  },
  sousTitre: {
    textAlign: 'center',
    color: '#64748B',
    marginBottom: 18,
  },
  statistiques: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#D6DFEF',
    gap: 8,
  },
  total: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#073B8C',
  },
  budget: {
    fontWeight: 'bold',
    color: '#087F5B',
  },
  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#D6DFEF',
  },
  titreSection: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#073B8C',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F3F6FC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  label: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  categories: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 12,
  },
  boutonCategorie: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#073B8C',
    alignItems: 'center',
  },
  categorieActive: {
    backgroundColor: '#073B8C',
  },
  texteCategorie: {
    color: '#073B8C',
    fontWeight: 'bold',
  },
  texteBlanc: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  erreur: {
    color: '#D00000',
    marginBottom: 10,
    fontWeight: 'bold',
  },
  boutonPrincipal: {
    backgroundColor: '#073B8C',
    padding: 13,
    borderRadius: 8,
    marginTop: 5,
  },
  boutonAnnuler: {
    backgroundColor: '#64748B',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  filtres: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 15,
  },
  boutonFiltre: {
    padding: 11,
    borderRadius: 8,
    backgroundColor: '#DCE5F4',
    minWidth: 110,
    alignItems: 'center',
  },
  filtreActif: {
    backgroundColor: '#073B8C',
  },
  texteFiltre: {
    fontWeight: 'bold',
    color: '#073B8C',
  },
  carte: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#D6DFEF',
  },
  nomDepense: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#073B8C',
  },
  montantDepense: {
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 5,
  },
  categorieDepense: {
    color: '#64748B',
    marginTop: 5,
  },
  statut: {
    fontWeight: 'bold',
    marginTop: 5,
    marginBottom: 12,
  },
  validee: {
    color: '#087F5B',
  },
  attente: {
    color: '#D97706',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  boutonAction: {
    backgroundColor: '#DCE5F4',
    padding: 9,
    borderRadius: 7,
  },
  texteAction: {
    color: '#073B8C',
    fontWeight: 'bold',
    fontSize: 12,
  },
  boutonModifier: {
    backgroundColor: '#087F5B',
    padding: 9,
    borderRadius: 7,
  },
  boutonSupprimer: {
    backgroundColor: '#D00000',
    padding: 9,
    borderRadius: 7,
  },
  vide: {
    textAlign: 'center',
    color: '#64748B',
    padding: 25,
    fontSize: 16,
  },

});
