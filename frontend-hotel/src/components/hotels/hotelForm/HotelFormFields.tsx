// src/components/hotels/hotelForm/HotelFormFields.tsx
'use client'

import {
  SimpleGrid,
  FormControl,
  FormLabel,
  Input,
  NumberInput,
  NumberInputField,
  Textarea,
} from '@chakra-ui/react'
import type { ReturnTypeUseHotelForm } from '@/hooks/useHotelForm'

interface Props {
  form: ReturnTypeUseHotelForm
}

export default function HotelFormFields({ form }: Props) {
  const { values, handleChange } = form

  return (
    <SimpleGrid columns={[1, 2]} spacing={4}>
      <FormControl isRequired>
        <FormLabel>Nom</FormLabel>
        <Input name="name" value={values.name ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl isRequired>
        <FormLabel>Adresse 1</FormLabel>
        <Input name="address1" value={values.address1 ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl>
        <FormLabel>Adresse 2</FormLabel>
        <Input name="address2" value={values.address2 ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl isRequired>
        <FormLabel>Code postal</FormLabel>
        <Input name="zipcode" value={values.zipcode ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl isRequired>
        <FormLabel>Ville</FormLabel>
        <Input name="city" value={values.city ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl isRequired>
        <FormLabel>Pays</FormLabel>
        <Input name="country" value={values.country ?? ''} onChange={handleChange} />
      </FormControl>

      <FormControl>
        <FormLabel>Description</FormLabel>
        <Textarea name="description" value={values.description ?? ''} onChange={handleChange} />
      </FormControl>

      {/* Capacité max */}
      <FormControl isRequired>
        <FormLabel>Capacité max</FormLabel>
        <NumberInput
          min={1}
          max={200}
          value={String(values.max_capacity ?? 1)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: 'max_capacity', value: valueAsNumber } } as any)
          }
        >
          <NumberInputField name="max_capacity" />
        </NumberInput>
      </FormControl>

      {/* Prix / nuit */}
      <FormControl isRequired>
        <FormLabel>Prix / nuit (€)</FormLabel>
        <NumberInput
          min={0}
          value={String(values.price_per_night ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: 'price_per_night', value: valueAsNumber } } as any)
          }
        >
          <NumberInputField name="price_per_night" />
        </NumberInput>
      </FormControl>

      {/* Latitude */}
      <FormControl isRequired>
        <FormLabel>Latitude</FormLabel>
        <NumberInput
          min={-90}
          max={90}
          value={String(values.lat ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: 'lat', value: valueAsNumber } } as any)
          }
        >
          <NumberInputField name="lat" />
        </NumberInput>
      </FormControl>

      {/* Longitude */}
      <FormControl isRequired>
        <FormLabel>Longitude</FormLabel>
        <NumberInput
          min={-180}
          max={180}
          value={String(values.lng ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: 'lng', value: valueAsNumber } } as any)
          }
        >
          <NumberInputField name="lng" />
        </NumberInput>
      </FormControl>
    </SimpleGrid>
  )
}
