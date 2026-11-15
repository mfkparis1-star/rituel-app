import { Alert } from 'react-native';

const copy = {
  en: {
    title: 'Share with Anthropic?',
    body: 'Rituel will send %s to Anthropic, a third-party AI provider, to generate your results.',
    cancel: 'Cancel',
    confirm: 'Share and continue',
    data: {
      photo: 'this photo',
      makeup: 'your selected occasion and photo, if included',
      quiz: 'your skin questionnaire answers and any note you entered',
      routine: 'your routine product names and skin type',
      reflection: 'your recent check-ins and skin profile details',
    },
  },
  fr: {
    title: 'Partager avec Anthropic ?',
    body: 'Rituel enverra %s à Anthropic, un fournisseur d’IA tiers, pour générer vos résultats.',
    cancel: 'Annuler',
    confirm: 'Partager et continuer',
    data: {
      photo: 'cette photo',
      makeup: 'l’occasion choisie et votre photo si vous en ajoutez une',
      quiz: 'vos réponses au questionnaire peau et la note que vous avez saisie',
      routine: 'les noms des produits de votre routine et votre type de peau',
      reflection: 'vos bilans récents et les détails de votre profil de peau',
    },
  },
  tr: {
    title: 'Anthropic ile paylaşılsın mı?',
    body: 'Rituel, sonuçlarını oluşturmak için %s üçüncü taraf yapay zekâ sağlayıcısı Anthropic’e gönderecek.',
    cancel: 'Vazgeç',
    confirm: 'Paylaş ve devam et',
    data: {
      photo: 'bu fotoğrafı',
      makeup: 'seçtiğin etkinliği ve eklediysen fotoğrafını',
      quiz: 'cilt anketi yanıtlarını ve yazdığın notu',
      routine: 'rutinindeki ürün adlarını ve cilt tipini',
      reflection: 'son günlük işaretlemelerini ve cilt profili bilgilerini',
    },
  },
} as const;

export function confirmAISharing(lang: keyof typeof copy, scope: keyof typeof copy.en.data): Promise<boolean> {
  const { title, body, cancel, confirm, data } = copy[lang];
  return new Promise((resolve) => {
    Alert.alert(title, body.replace('%s', data[scope]), [
      { text: cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirm, onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}
