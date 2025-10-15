'use client'

import { useState, ChangeEvent } from 'react'
import type { ReturnTypeUseHotelForm } from '@/hooks/useHotelForm'
import { useToast } from '@chakra-ui/react'

export type PhotoFile = { id?: number; file: File; preview?: string; position?: number }

export type ReturnTypeUseHotelPhotos = {
  files: PhotoFile[]
  handleUpload: (e: ChangeEvent<HTMLInputElement>) => void
  removeFile: (index: number) => void
  updatePosition: (index: number, position: number | undefined) => void
  validatePositions: () => boolean
  clearFiles: () => void
}

export function useHotelPhotos(
  form: ReturnTypeUseHotelForm,
  existingPictures?: Array<{ position?: number }>
): ReturnTypeUseHotelPhotos {
  const [files, setFiles] = useState<PhotoFile[]>([])
  const toast = useToast()

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
  
    const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2 MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const validFiles: PhotoFile[] = []
    const acceptedFileList: File[] = []
  
    Array.from(e.target.files).forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        toast({
          title: 'Fichier trop volumineux',
          description: `${file.name} dépasse la limite de 2 MB (${(file.size / 1024 / 1024).toFixed(1)} MB).
          Veuillez choisir un fichier plus petit.`,
          status: 'error',
          duration: 5000,
          isClosable: true,
        })
        return
      }
  
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: 'Type de fichier invalide',
          description: `${file.name} n’est pas une image valide (JPEG, PNG ou WEBP uniquement).`,
          status: 'error',
          duration: 5000,
          isClosable: true,
        })
        return
      }
  
      // ✅ Si tout est OK :
      validFiles.push({
        file,
        preview: URL.createObjectURL(file),
        position: undefined,
      })
      acceptedFileList.push(file)
    })
  
    if (validFiles.length > 0) {
      setFiles((prev) => [...prev, ...validFiles])
    }
  
    // 🧠 Si on a des fichiers valides → on recrée une FileList propre
    // Sinon on vide complètement l’input
    if (acceptedFileList.length > 0) {
      const dataTransfer = new DataTransfer()
      acceptedFileList.forEach((f) => dataTransfer.items.add(f))
      e.target.files = dataTransfer.files
    } else {
      e.target.value = ''
    }
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const updatePosition = (index: number, position: number | undefined) => {
    setFiles((prev) => prev.map((file, i) => 
      i === index ? { ...file, position } : file
    ))
  }

  const validatePositions = (): boolean => {
    
    const newPositions = files
      .map(f => f.position)
      .filter(pos => pos !== undefined && pos !== null && pos > 0)
    
    // Vérifier les positions doublons dans les nouvelles photos
    const duplicates = newPositions.filter((pos, index) => newPositions.indexOf(pos) !== index)
    if (duplicates.length > 0) {
      const uniqueDuplicates = [...new Set(duplicates)]
      toast({
        title: 'Positions en doublon détectées',
        description: `Les positions ${uniqueDuplicates.join(', ')} sont utilisées plusieurs fois dans les nouvelles photos. Veuillez choisir des positions différentes.`,
        status: 'error',
        duration: 6000,
        isClosable: true,
      })
      return false
    }
    
    // Vérifier les conflits avec les photos existantes
    if (existingPictures && existingPictures.length > 0) {
      const existingPositions = existingPictures
        .map(p => p.position)
        .filter(pos => pos !== undefined && pos !== null && pos > 0)
      
      const conflicts = newPositions.filter(pos => existingPositions.includes(pos))
      
      if (conflicts.length > 0) {
        const uniqueConflicts = [...new Set(conflicts)]
        toast({
          title: 'Positions déjà occupées',
          description: `Les positions ${uniqueConflicts.join(', ')} sont déjà utilisées par d'autres photos de cet hôtel. Veuillez choisir des positions libres ou laissez vides pour attribution automatique.`,
          status: 'error',
          duration: 7000,
          isClosable: true,
        })
        return false
      }
    }
    
    return true
  }

  const clearFiles = () => {
    // Libérer les URLs des objets pour éviter les fuites mémoire
    files.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview)
      }
    })
    setFiles([])
  }

  return { files, handleUpload, removeFile, updatePosition, validatePositions, clearFiles }
}
