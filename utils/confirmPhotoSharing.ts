import { Alert } from 'react-native';

const copy = {
  en: ['Share this photo with AI?', 'Rituel will send this photo to Anthropic, a third-party AI provider, to generate your results.', 'Cancel', 'Share photo'],
  fr: ['Partager cette photo avec l’IA ?', 'Rituel enverra cette photo à Anthropic, un fournisseur d’IA tiers, pour générer vos résultats.', 'Annuler', 'Partager la photo'],
  tr: ['Fotoğraf yapay zekâ ile paylaşılsın mı?', 'Rituel, sonuçlarını oluşturmak için bu fotoğrafı üçüncü taraf yapay zekâ sağlayıcısı Anthropic’e gönderecek.', 'Vazgeç', 'Fotoğrafı paylaş'],
} as const;

export function confirmPhotoSharing(lang: keyof typeof copy): Promise<boolean> {
  const [title, message, cancel, confirm] = copy[lang];
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: cancel, style: 'cancel', onPress: () => resolve(false) },
      { text: confirm, onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}
