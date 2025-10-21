// src/components/hotels/hotelForm/HotelFormFields.tsx
"use client";

import {
  SimpleGrid,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  NumberInput,
  NumberInputField,
  Textarea,
} from "@chakra-ui/react";
import type { ReturnTypeUseHotelForm } from "@/hooks/useHotelForm";

interface Props {
  form: ReturnTypeUseHotelForm;
}

export default function HotelFormFields({ form }: Props) {
  const { values, errors, handleChange } = form;

  return (
    <SimpleGrid columns={[1, 2]} spacing={4}>
      <FormControl isRequired isInvalid={!!errors.name}>
        <FormLabel>Nom</FormLabel>
        <Input name="name" value={values.name ?? ""} onChange={handleChange} />
        <FormErrorMessage>{errors.name}</FormErrorMessage>
      </FormControl>

      <FormControl isRequired isInvalid={!!errors.address1}>
        <FormLabel>Adresse 1</FormLabel>
        <Input
          name="address1"
          value={values.address1 ?? ""}
          onChange={handleChange}
        />
        <FormErrorMessage>{errors.address1}</FormErrorMessage>
      </FormControl>

      <FormControl>
        <FormLabel>Adresse 2</FormLabel>
        <Input
          name="address2"
          value={values.address2 ?? ""}
          onChange={handleChange}
        />
      </FormControl>

      <FormControl isRequired isInvalid={!!errors.zipcode}>
        <FormLabel>Code postal</FormLabel>
        <Input
          name="zipcode"
          value={values.zipcode ?? ""}
          onChange={handleChange}
        />
        <FormErrorMessage>{errors.zipcode}</FormErrorMessage>
      </FormControl>

      <FormControl isRequired isInvalid={!!errors.city}>
        <FormLabel>Ville</FormLabel>
        <Input name="city" value={values.city ?? ""} onChange={handleChange} />
        <FormErrorMessage>{errors.city}</FormErrorMessage>
      </FormControl>

      <FormControl isRequired isInvalid={!!errors.country}>
        <FormLabel>Pays</FormLabel>
        <Input
          name="country"
          value={values.country ?? ""}
          onChange={handleChange}
        />
        <FormErrorMessage>{errors.country}</FormErrorMessage>
      </FormControl>

      <FormControl>
        <FormLabel>Description</FormLabel>
        <Textarea
          name="description"
          value={values.description ?? ""}
          onChange={handleChange}
        />
      </FormControl>

      {/* Capacité max */}
      <FormControl isRequired isInvalid={!!errors.max_capacity}>
        <FormLabel>Capacité max</FormLabel>
        <NumberInput
          min={1}
          max={200}
          value={String(values.max_capacity ?? 1)}
          onChange={(_, valueAsNumber) =>
            handleChange({
              target: { name: "max_capacity", value: valueAsNumber },
            })
          }
        >
          <NumberInputField name="max_capacity" />
        </NumberInput>
        <FormErrorMessage>{errors.max_capacity}</FormErrorMessage>
      </FormControl>

      {/* Prix / nuit */}
      <FormControl isRequired isInvalid={!!errors.price_per_night}>
        <FormLabel>Prix / nuit (€)</FormLabel>
        <NumberInput
          min={0}
          value={String(values.price_per_night ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({
              target: { name: "price_per_night", value: valueAsNumber },
            })
          }
        >
          <NumberInputField name="price_per_night" />
        </NumberInput>
        <FormErrorMessage>{errors.price_per_night}</FormErrorMessage>
      </FormControl>

      {/* Latitude */}
      <FormControl isRequired isInvalid={!!errors.lat}>
        <FormLabel>Latitude</FormLabel>
        <NumberInput
          min={-90}
          max={90}
          value={String(values.lat ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: "lat", value: valueAsNumber } })
          }
        >
          <NumberInputField name="lat" />
        </NumberInput>
        <FormErrorMessage>{errors.lat}</FormErrorMessage>
      </FormControl>

      {/* Longitude */}
      <FormControl isRequired isInvalid={!!errors.lng}>
        <FormLabel>Longitude</FormLabel>
        <NumberInput
          min={-180}
          max={180}
          value={String(values.lng ?? 0)}
          onChange={(_, valueAsNumber) =>
            handleChange({ target: { name: "lng", value: valueAsNumber } })
          }
        >
          <NumberInputField name="lng" />
        </NumberInput>
        <FormErrorMessage>{errors.lng}</FormErrorMessage>
      </FormControl>
    </SimpleGrid>
  );
}
