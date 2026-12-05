import React from "react";
import { Button, useDisclosure } from "@chakra-ui/react";
import ClaseFormModal from "./ClaseFormModal";

function EditClass({ cls, onSaved }) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Button onClick={onOpen}>Editar</Button>
      <ClaseFormModal isOpen={isOpen} onClose={onClose} clase={cls} onSaved={onSaved} />
    </>
  );
}

export default EditClass;