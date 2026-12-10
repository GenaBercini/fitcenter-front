import {
  FormControl,
  Input,
  InputGroup,
  InputRightElement,
  Button,
  FormErrorMessage,
  FormHelperText,
  Text,
  HStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa";

const PasswordInput = ({
  field,
  errors,
  handleChange,
  values,
  placeholder = "Contraseña",
  ayuda,
}) => {
  const [show, setShow] = useState(false);
  return (
    <FormControl isInvalid={errors[field]}>
      <HStack align="center">
        <InputGroup size="md">
          <Input
            placeholder={placeholder}
            type={show ? "text" : "password"}
            value={values[field]}
            onChange={(e) => handleChange(field, e.target.value)}
          />
          <InputRightElement width="4.5rem">
            <Button h="1.75rem" size="sm" onClick={() => setShow(!show)}>
              {show ? <FaRegEyeSlash /> : <FaRegEye />}
            </Button>
          </InputRightElement>
        </InputGroup>
          <Text color="red.500" fontWeight="bold" fontSize="lg">
            *
          </Text>
      </HStack>
      {errors[field] ? (
        <FormErrorMessage>{errors[field]}</FormErrorMessage>
      ) : (
        ayuda && <FormHelperText fontSize="xs">{ayuda}</FormHelperText>
      )}
    </FormControl>
  );
};
export default PasswordInput;