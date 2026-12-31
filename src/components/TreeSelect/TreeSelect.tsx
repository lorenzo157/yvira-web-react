import React from "react";
import { Flex } from "@chakra-ui/react";
import { Select } from "chakra-react-select";
import { Tree } from "../../types/Tree";

interface TreeSelectProps {
  trees: Tree[];
  selectedTree?: Tree;
  onChange: (tree: Tree | undefined) => void;
}

const TreeSelect: React.FC<TreeSelectProps> = ({ trees, selectedTree, onChange }) => (
  <Flex gap={2} alignItems="center" justify="center" zIndex={5000}>
    <Select
      size="sm"
      chakraStyles={{
        container: (provided) => ({
          ...provided,
          backgroundColor: "gray.200",
          width: "200px",
        }),
        control: (provided) => ({
          ...provided,
          borderColor: selectedTree ? "red" : provided.borderColor,
          boxShadow: selectedTree ? "0 0 0 1px red" : provided.boxShadow,
          "&:hover": {
            borderColor: selectedTree ? "red" : provided.borderColor,
          },
        }),
      }}
      noOptionsMessage={() => "No hay opciones"}
      placeholder="Ingrese el ID"
      isClearable
      value={
        selectedTree ? { value: selectedTree.idTree, label: String(selectedTree.idTree) } : null
      }
      onChange={(value) => onChange(trees.find((t) => t.idTree === value?.value))}
      options={trees.map((v) => ({
        value: v.idTree,
        label: String(v.idTree),
      }))}
    />
  </Flex>
);

export default TreeSelect;
