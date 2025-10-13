'use client'

import { Button, HStack, useToast } from '@chakra-ui/react'
import { useRouter } from 'next/navigation'
import { ReturnTypeUseHotelForm } from '@/hooks/useHotelForm'
import { ReturnTypeUseHotelPhotos } from '@/hooks/useHotelPhotos'

interface Props {
  form: ReturnTypeUseHotelForm
  photos: ReturnTypeUseHotelPhotos
  isEdit?: boolean
}

export default function HotelFormActions({ form, photos, isEdit }: Props) {
  const toast = useToast()
  const router = useRouter()

  const handleSubmit = async () => {
    try {
      // ✅ Valider les champs du formulaire
      const valid = form.validate()
      if (!valid) {
        toast({
          title: 'Champs invalides',
          description: "Veuillez corriger les erreurs mises en évidence",
          status: 'error',
        })
        return
      }
      // ✅ Validation des positions avant envoi
      if (!photos.validatePositions()) {
        toast({
          title: 'Positions invalides',
          description: 'Chaque photo doit avoir une position unique et positive',
          status: 'error',
        })
        return // Arrêter si validation échoue
      }
      
      // ✅ On passe les fichiers avec leurs positions
      await form.submit(photos.files)
      
      const action = isEdit ? 'modifié' : 'créé'
      const actionCapitalized = isEdit ? 'Modifié' : 'Créé'
      
      toast({ 
        title: 'Succès', 
        description: `Hôtel ${action} avec succès`, 
        status: 'success' 
      })
      
      // Redirection vers /hotels après le toast de succès
      router.push('/hotels')
    } catch (err: any) {
      const action = isEdit ? 'modifier' : 'créer'
      toast({
        title: 'Erreur',
        description: err.message || `Impossible de ${action} l'hôtel`,
        status: 'error',
      })
    }
  }

  return (
    <HStack spacing={4}>
      <Button colorScheme="green" onClick={handleSubmit} isLoading={form.loading} isDisabled={form.loading}>
        Enregistrer
      </Button>
      <Button onClick={() => {
        form.reset()
        photos.clearFiles()
      }} variant="outline" isDisabled={form.loading}>
        Annuler
      </Button>
    </HStack>
  )
}
