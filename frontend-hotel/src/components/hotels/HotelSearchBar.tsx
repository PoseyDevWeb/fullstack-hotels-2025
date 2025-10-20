"use client";
import { useState } from "react";
import { Input, Button, Flex, Select } from "@chakra-ui/react";

interface Props {
  onSearch: (query: string) => void;
  onSortChange: (field: string, order: string) => void;
}

export const HotelSearchBar = ({ onSearch, onSortChange }: Props) => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("name");
  const [order, setOrder] = useState("asc");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(search);
    onSortChange(sort, order);
  };

  return (
    <Flex
      as="form"
      gap={3}
      mb={4}
      align="center"
      wrap="wrap"
      onSubmit={handleSubmit}
    >
      <Input
        placeholder="Rechercher par nom ou ville..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        width="250px"
        aria-label="Rechercher des hôtels par nom ou ville"
      />
      <Select
        value={sort}
        onChange={e => setSort(e.target.value)}
        width="160px"
        aria-label="Trier par"
      >
        <option value="name">Nom</option>
        <option value="city">Ville</option>
        <option value="price_per_night">Prix/nuit</option>
      </Select>
      <Select
        value={order}
        onChange={e => setOrder(e.target.value)}
        width="120px"
        aria-label="Ordre de tri"
      >
        <option value="asc">Ascendant</option>
        <option value="desc">Descendant</option>
      </Select>
      <Button colorScheme="blue" type="submit" aria-label="Lancer la recherche">
        Rechercher
      </Button>
    </Flex>
  );
};
