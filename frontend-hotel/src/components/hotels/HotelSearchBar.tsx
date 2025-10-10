'use client'
import { useState } from 'react'
import { Input, Button, Flex } from '@chakra-ui/react'

interface Props {
  onSearch: (query: string) => void
  onSortChange: (field: string, order: string) => void
}

export const HotelSearchBar = ({ onSearch, onSortChange }: Props) => {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('name')
  const [order, setOrder] = useState('asc')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearch(search)
    onSortChange(sort, order)
  }

  return (
    <Flex as="form" gap={3} mb={4} align="center" wrap="wrap" onSubmit={handleSubmit}>
      <Input
        placeholder="Rechercher par nom ou ville..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        width="250px"
      />
      <select 
        value={sort} 
        onChange={(e) => setSort(e.target.value)} 
        style={{
          width: '160px',
          height: '40px',
          padding: '0 12px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          backgroundColor: 'white',
          fontSize: '14px'
        }}
      >
        <option value="name">Nom</option>
        <option value="city">Ville</option>
        <option value="price_per_night">Prix/nuit</option>
      </select>
      <select 
        value={order} 
        onChange={(e) => setOrder(e.target.value)} 
        style={{
          width: '120px',
          height: '40px',
          padding: '0 12px',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          backgroundColor: 'white',
          fontSize: '14px'
        }}
      >
        <option value="asc">Ascendant</option>
        <option value="desc">Descendant</option>
      </select>
      <Button colorScheme="blue" type="submit">
        Rechercher
      </Button>
    </Flex>
  )
}
