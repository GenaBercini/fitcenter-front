import React from "react";
import { Button, useDisclosure } from "@chakra-ui/react";
import ClaseFormModal from "./ClaseFormModal";

function AddClass({ onSaved }) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Button colorScheme="blue" onClick={onOpen}>
        Agregar clase
      </Button>
      <ClaseFormModal isOpen={isOpen} onClose={onClose} onSaved={onSaved} />
    </>
  );
}

export default AddClass;