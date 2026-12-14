import type { ReactNode } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView } from 'react-native';
import Icon from './Icon';

/**
 * Reusable native modal dialog component built with React Native Modal API.
 * Uses onRequestClose for Android hardware back button handling without DOM APIs.
 *
 * @author AI Assistant Collaboration
 */
interface ModalDialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function ModalDialog({
  isOpen,
  onClose,
  title,
  children,
  footer,
}: ModalDialogProps) {
  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      {/* Lapisan overlay penuh: mengetuk area gelap di luar kartu otomatis memanggil `onClose` */}
      <View style={styles.backdropOverlay}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.dialogContainer}>
          <View style={styles.dialogHeader}>
            <Text style={styles.dialogTitleText}>{title}</Text>
            <TouchableOpacity
              onPress={onClose}
              accessibilityLabel="Tutup Dialog"
              style={styles.closeButton}
            >
              <Icon name="close" size={16} color="#78716c" />
            </TouchableOpacity>
          </View>

          {/* Konten silabus berada dalam ScrollView agar aman diakses di layar ponsel berukuran kecil */}
          <ScrollView style={styles.dialogBody} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>

          {footer ? <View style={styles.dialogFooter}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdropOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 25, 23, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialogContainer: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#e7e5e4',
    borderBottomWidth: 4,
    borderBottomColor: '#d6d3d1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 8,
    overflow: 'hidden',
  },
  dialogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f0e8',
  },
  dialogTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1c1917',
    flex: 1,
    marginRight: 8,
  },
  closeButton: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#f5f0e8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogBody: {
    padding: 18,
  },
  dialogFooter: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: '#faf7f2',
    borderTopWidth: 1,
    borderTopColor: '#f5f0e8',
  },
});
